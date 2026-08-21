import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const SETTINGS_ID = 1;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retorna as configurações, criando o registro padrão na primeira leitura.
   *
   * `ownClubTeamId` NÃO é coluna de site_settings: é derivado de
   * Team.isOwnClub, que continua sendo a única fonte da verdade sobre quem é
   * o clube dono. Assim o painel consegue pré-selecionar o time sem duplicar
   * o dado em dois lugares (e sem migration).
   */
  async get() {
    const settings = await this.prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID },
      update: {},
    });

    return { ...settings, ownClubTeamId: await this.findOwnClubTeamId() };
  }

  async update(data: UpdateSettingsDto) {
    // ownClubTeamId não é coluna de site_settings — tem que sair do payload
    // antes do upsert, senão o Prisma rejeita o campo desconhecido.
    const { ownClubTeamId, ...settingsData } = data;

    await this.prisma.siteSettings.upsert({
      where: { id: SETTINGS_ID },
      create: { id: SETTINGS_ID, ...this.clean(settingsData) },
      update: this.clean(settingsData),
    });

    // Marca o clube ANTES de sincronizar o nome: se as duas coisas vierem na
    // mesma requisição, o nome precisa cair no time recém-selecionado.
    if (ownClubTeamId !== undefined) {
      await this.setOwnClubTeam(ownClubTeamId);
    }

    // Mantém o time do clube (usado em partidas/classificação) em sincronia
    if (settingsData.clubName !== undefined || settingsData.logoUrl !== undefined) {
      await this.prisma.team.updateMany({
        where: { isOwnClub: true },
        data: {
          ...(settingsData.clubName !== undefined ? { name: settingsData.clubName } : {}),
          ...(settingsData.logoUrl !== undefined
            ? { logoUrl: settingsData.logoUrl ?? null }
            : {}),
        },
      });
    }

    return this.get();
  }

  /** ID do time marcado como clube dono, ou null se nenhum estiver marcado. */
  private async findOwnClubTeamId(): Promise<number | null> {
    const team = await this.prisma.team.findFirst({
      where: { isOwnClub: true },
      select: { id: true },
      orderBy: { id: 'asc' },
    });
    return team?.id ?? null;
  }

  /**
   * Define qual time é o clube dono do site, garantindo exclusividade:
   * desmarca todos e marca apenas o informado. `null` desmarca todos.
   */
  private async setOwnClubTeam(teamId: number | null): Promise<void> {
    if (teamId !== null) {
      const team = await this.prisma.team.findUnique({ where: { id: teamId } });
      if (!team) {
        throw new NotFoundException(`Time com ID ${teamId} não encontrado.`);
      }
    }

    await this.prisma.$transaction(async (tx) => {
      // Só desmarca quem não é o escolhido, para não gerar escrita inútil
      await tx.team.updateMany({
        where: teamId === null ? { isOwnClub: true } : { isOwnClub: true, id: { not: teamId } },
        data: { isOwnClub: false },
      });
      if (teamId !== null) {
        await tx.team.update({ where: { id: teamId }, data: { isOwnClub: true } });
      }
    });
  }

  /** Normaliza strings vazias para null nos campos opcionais. */
  private clean(data: Omit<UpdateSettingsDto, 'ownClubTeamId'>) {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      result[key] = typeof value === 'string' && value.trim() === '' && key !== 'clubName'
        ? null
        : value;
    }
    return result;
  }
}

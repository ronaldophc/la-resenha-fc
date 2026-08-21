import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @ApiOperation({
    summary: 'Retorna as configurações gerais do site/clube',
    description:
      'Inclui ownClubTeamId, derivado de Team.isOwnClub — é null quando nenhum time ' +
      'está marcado como clube dono (nesse caso o site público não lista partidas).',
  })
  @ApiResponse({ status: 200, description: 'Configurações retornadas com sucesso' })
  @Get()
  async get() {
    return this.settingsService.get();
  }

  @ApiOperation({ summary: 'Atualiza as configurações gerais do site/clube (Apenas ADMIN)' })
  @ApiResponse({ status: 200, description: 'Configurações atualizadas com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados de entrada malformados ou inválidos' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 404, description: 'Time informado em ownClubTeamId não encontrado' })
  @ApiBearerAuth()
  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(@Body() dto: UpdateSettingsDto) {
    return this.settingsService.update(dto);
  }
}

/**
 * Backfill único da migração para o modelo de partidas com times reais:
 *  1. Garante que exista um time marcado como clube da casa (isOwnClub)
 *  2. Para cada partida legada: mandante = clube da casa, visitante = time
 *     criado/encontrado a partir do nome textual `opponent`
 *
 * O nome do clube NÃO está fixo no script. A ordem de resolução é:
 *  1. o time que já estiver com isOwnClub = true
 *  2. OWN_CLUB_NAME (variável de ambiente) ou o primeiro argumento da linha
 *     de comando — usado para criar/marcar o clube quando ainda não existe
 * Se nada disso resolver, o script aborta em vez de inventar um nome.
 *
 * Idempotente: pode rodar mais de uma vez sem duplicar nada.
 * Uso: node prisma/backfill-teams.js "Nome do Clube"   (a partir de apps/api)
 *  ou: OWN_CLUB_NAME="Nome do Clube" node prisma/backfill-teams.js
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // 1. Clube da casa
  const providedName = (process.env.OWN_CLUB_NAME || process.argv[2] || '').trim();

  // Já marcado no banco? É a fonte mais confiável.
  let ownClub = await prisma.team.findFirst({ where: { isOwnClub: true } });

  if (!ownClub) {
    if (!providedName) {
      throw new Error(
        'Nenhum time está marcado como clube da casa (isOwnClub) e nenhum nome foi ' +
          'informado. Rode com OWN_CLUB_NAME="Nome do Clube" ou passe o nome como ' +
          'primeiro argumento.',
      );
    }
    // Existe um time com esse nome? Só marca a flag; senão, cria.
    const existing = await prisma.team.findFirst({
      where: { name: { equals: providedName, mode: 'insensitive' } },
    });
    ownClub = existing
      ? await prisma.team.update({ where: { id: existing.id }, data: { isOwnClub: true } })
      : await prisma.team.create({ data: { name: providedName, isOwnClub: true } });
  }
  console.log(`Clube da casa: ${ownClub.name} (id ${ownClub.id})`);

  // 2. Partidas sem vínculo de time
  const legacyMatches = await prisma.match.findMany({
    where: { OR: [{ homeTeamId: null }, { awayTeamId: null }] },
  });
  console.log(`Partidas legadas a migrar: ${legacyMatches.length}`);

  for (const match of legacyMatches) {
    let awayTeamId = match.awayTeamId;
    if (!awayTeamId) {
      const opponentName = (match.opponent || '').trim();
      if (!opponentName) {
        console.warn(`  Partida ${match.id} sem adversário textual — pulando.`);
        continue;
      }
      let opponentTeam = await prisma.team.findFirst({
        where: { name: { equals: opponentName, mode: 'insensitive' } },
      });
      if (!opponentTeam) {
        opponentTeam = await prisma.team.create({ data: { name: opponentName } });
        console.log(`  Time criado: ${opponentTeam.name} (id ${opponentTeam.id})`);
      }
      awayTeamId = opponentTeam.id;
    }

    await prisma.match.update({
      where: { id: match.id },
      data: {
        homeTeamId: match.homeTeamId ?? ownClub.id,
        awayTeamId,
      },
    });

    // Garante inscrição dos dois times se a partida é de campeonato
    if (match.championshipId) {
      for (const teamId of [match.homeTeamId ?? ownClub.id, awayTeamId]) {
        await prisma.standing.upsert({
          where: {
            championshipId_teamId: { championshipId: match.championshipId, teamId },
          },
          create: { championshipId: match.championshipId, teamId },
          update: {},
        });
      }
    }
    console.log(`  Partida ${match.id} migrada.`);
  }

  console.log('Backfill concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

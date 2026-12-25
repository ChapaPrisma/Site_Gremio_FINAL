import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ButtonLink } from '@/components/button-link';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';

// Quem ajudou a fazer o site e de onde vêm os dados. Os nomes são os que cada projeto publica como
// autores. Pessoa nova só entra se pedir para aparecer (docs/lgpd.md).
//
// É a única página que cita a chapa Prisma: decisão do usuário, só para dizer quem fez o site.

const page: PageInfo = {
  title: 'Créditos',
  description:
    'As pessoas e os projetos que ajudaram a construir o site do Grêmio Politécnico, e de onde vêm os dados.',
};

export const generateMetadata = () => pageMetadata(page);

// Quem faz o site. O primeiro vem em destaque; os outros da diretoria entram abaixo dele.
const team: { name: string; role: string }[] = [
  { name: 'Guilherme Novais Petrilli', role: 'Diretor' },
];

const people: {
  name: string;
  who?: string;
  what: string;
  link?: { label: string; href: string };
}[] = [
  {
    name: 'usp-mcp',
    who: 'Caio Castro e João Pedro Gunthen',
    what: 'Mapearam o caminho público até os dados do JupiterWeb. É por causa deles que os créditos e as ementas aparecem em Disciplinas.',
    link: { label: 'Ver o usp-mcp', href: 'https://github.com/CaioCastro1/mcp-usp' },
  },
  {
    name: 'MatrUSP',
    who: 'Bruno de Oliveira Endo, José Ernesto Young Rodrigues, Pedro Paulo Vezza Campos, Rafael Marinaro Verona, Samuel Libardi Godoy e William Alexandre Miura Gnann, com orientação de José Coelho de Pina (BCC, IME-USP)',
    what: 'Deles vêm a ideia do montador de grade e o caminho até as turmas, os horários e as vagas no JupiterWeb. O MatrUSP, por sua vez, nasceu do MatrUFSC e do CAPIM, de Ramiro Polla.',
    link: { label: 'Ver o MatrUSP', href: 'https://github.com/matrusp/matrusp' },
  },
  {
    name: 'Politécnicos',
    who: 'politecnicos.com.br',
    what: 'Os textos e as fotos das Tradições vêm do arquivo deles, que também guarda as edições antigas de O Politécnico. [A CONFERIR: a autorização foi dada para o site antigo]',
    link: {
      label: 'Quem faz o Politécnicos',
      href: 'https://www.politecnicos.com.br/quem-somos',
    },
  },
  {
    name: 'USPolis',
    who: 'Sistema de alocação de salas da Poli',
    what: 'As salas livres e a sala de cada aula vêm dele.',
    link: { label: 'Abrir o USPolis', href: 'https://www.uspolis.com.br/public/allocations' },
  },
];

const sources: { what: string; name: string; href?: string; note?: string }[] = [
  {
    what: 'Cardápio',
    name: 'página dos restaurantes da USP',
    href: 'https://uspdigital.usp.br/rucard/Jsp/cardapioSAS.jsp',
  },
  {
    what: 'Datas',
    name: 'Calendário Escolar 2027',
    href: 'https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf',
  },
  {
    what: 'Disciplinas e turmas',
    name: 'JupiterWeb',
    href: 'https://uspdigital.usp.br/jupiterweb/',
  },
  {
    what: 'Ônibus',
    name: 'dados abertos da SPTrans',
    href: 'https://www.sptrans.com.br/desenvolvedores/',
    note: ', espelhados pelo Mobility Database',
  },
  {
    what: 'Mapas e maquete',
    name: 'colaboradores do OpenStreetMap',
    href: 'https://www.openstreetmap.org/copyright',
    note: ', licença ODbL',
  },
  {
    what: 'Subidas nos caminhos a pé',
    name: 'relevo SRTM, da NASA',
    note: ', pelo Open Topo Data',
  },
  { what: 'Grupos de extensão', name: 'páginas da Escola Politécnica' },
  {
    what: 'Cores dos azulejos de turma',
    name: 'logos dos centros acadêmicos da Poli',
  },
  { what: 'Letra', name: 'Archivo, da Omnibus-Type', note: ', licença OFL' },
  { what: 'Gravura do prédio', name: '[A PREENCHER: autoria e ano]' },
];

export default function CreditsScreen() {
  return (
    <Screen title={page.title} back={{ href: '/', label: 'Início' }} cover="gears">
      <PageHead title={page.title} />
      <Section tone="brand" title="Diretoria de Tecnologia da chapa Prisma" split>
        {team.map(({ name, role }, index) => (
          <View key={name}>
            <ThemedText type={index === 0 ? 'subtitle' : 'heading'} role="heading" aria-level={3}>
              {name}
            </ThemedText>
            <ThemedText type={index === 0 ? 'lead' : 'default'}>{role}</ThemedText>
          </View>
        ))}
      </Section>
      <Section title="Quem colaborou">
        <ThemedText type="lead" style={styles.lead}>
          Este site é feito por muita gente, de dentro e de fora da Poli. Aqui estão as pessoas e os
          projetos que ajudaram a construí-lo, e com o quê.
        </ThemedText>
        {people.map(({ name, who, what, link }) => (
          <RuledRow key={name} title={name} level={3}>
            {who && <ThemedText type="bold">{who}</ThemedText>}
            <ThemedText>{what}</ThemedText>
            {link && (
              <TextLink href={link.href as Href} type="strong">
                {link.label}
              </TextLink>
            )}
          </RuledRow>
        ))}
      </Section>
      <Section tone="ice" title="De onde vêm os dados" split>
        <View role="list" style={styles.sources}>
          {sources.map(({ what, name, href, note }) => (
            <ThemedText key={what} role="listitem">
              <ThemedText type="bold">{what}: </ThemedText>
              {href ? <TextLink href={href as Href}>{name}</TextLink> : name}
              {note}
            </ThemedText>
          ))}
        </View>
      </Section>
      <Section tone="yellow" title="Colabore você também" split>
        <ThemedText type="lead">
          Tem uma foto antiga, um texto, um dado, um código ou uma ideia? Fale com o Grêmio. Quem
          ajuda entra nesta página, se quiser aparecer.
        </ThemedText>
        <ButtonLink href="/union/contato">Quero colaborar</ButtonLink>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: {
    maxWidth: 680,
  },
  sources: {
    gap: 8,
  },
});

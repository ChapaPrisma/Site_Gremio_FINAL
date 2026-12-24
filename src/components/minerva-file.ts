// O endereço do desenho da Minerva na web, para usá-lo como fundo (minerva.web.tsx, mosaic.web.tsx). Um
// arquivo só para o site inteiro (14 KB comprimido): o navegador guarda e não baixa de novo.
const file = require('@/assets/images/minerva.svg') as { uri: string } | string;
export const minervaUrl = typeof file === 'string' ? file : file.uri;

import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { ReactNode } from 'react';

import { Colors } from '@/constants/theme';
import { themeCss } from '@/lib/theme-css';

// HTML de todas as páginas do site (só existe na web, na geração estática).
// Baseado no modelo do Expo SDK 58: headNodes e bodyNodes trazem o CSS e os scripts da página;
// sem eles o site fica sem JavaScript.
export default function Root({ children }: { children: ReactNode }) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();

  return (
    <html {...htmlAttributes} lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        {/* A barra do navegador do celular continua o azul do cabeçalho. */}
        <meta
          name="theme-color"
          content={Colors.light.brand}
          media="(prefers-color-scheme: light)"
        />
        <meta name="theme-color" content={Colors.dark.brand} media="(prefers-color-scheme: dark)" />
        <ScrollViewStyleReset />
        <style id="theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

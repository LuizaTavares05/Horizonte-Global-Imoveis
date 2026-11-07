export function DemoNotice({ children = 'Imóveis, valores, características e fotografias demonstrativos. Não representam ofertas disponíveis.' }: { children?: React.ReactNode }) {
  return <p className="demo-notice"><span className="demo-notice__label">Versão demonstrativa</span>{children}</p>;
}

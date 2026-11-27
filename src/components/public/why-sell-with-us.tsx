import { Camera, Scale, Share2, Signature } from "lucide-react";

const pillars = [
  {
    icon: Camera,
    title: "Fotografia profissional",
    text: "Imagens e vídeos que valorizam cada espaço e despertam o interesse certo desde o primeiro contacto.",
  },
  {
    icon: Share2,
    title: "Divulgação em portais e redes",
    text: "Presença nos principais portais imobiliários e nas redes sociais, com comunicação consistente e dirigida.",
  },
  {
    icon: Scale,
    title: "Apoio jurídico",
    text: "Orientação clara em documentação, contratos e formalidades — para avançar com segurança em cada etapa.",
  },
  {
    icon: Signature,
    title: "Acompanhamento até à escritura",
    text: "Da angariação às chaves: visitas, propostas e fecho, com proximidade e atenção ao que importa para si.",
  },
] as const;

type WhySellWithUsProps = {
  kicker?: string | undefined;
  title?: string | undefined;
  text?: string | undefined;
};

export function WhySellWithUs({
  kicker = "Porquê vender connosco",
  title = "O plano de marketing da Sérgio Silva Imobiliária",
  text = "Um acompanhamento completo para posicionar o seu imóvel com elegância, alcance e confiança — do primeiro anúncio até à escritura.",
}: WhySellWithUsProps) {
  return (
    <section id="porque-vender" className="scroll-mt-20 border-y border-border bg-paper px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase text-gold-deep">{kicker}</p>
          <h2 className="mt-4 text-3xl leading-tight sm:text-4xl">{title}</h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">{text}</p>
        </div>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title: pillarTitle, text: pillarText }, index) => (
            <li key={pillarTitle} className="public-enter relative">
              <p className="font-display text-3xl text-gold-deep/70">{String(index + 1).padStart(2, "0")}</p>
              <Icon className="mt-5 size-7 text-gold-deep" strokeWidth={1.4} />
              <h3 className="mt-4 text-lg font-medium">{pillarTitle}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{pillarText}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

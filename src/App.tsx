/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dog, 
  Cat, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  ShieldCheck, 
  Utensils,
  ArrowRight,
  Star,
  HelpCircle,
  ShoppingBag,
  Heart
} from 'lucide-react';

// --- Tracking Helper ---
declare global {
  interface Window {
    utmify?: any;
    fbq?: any;
    ut?: any;
  }
}

const sendTrackingEvent = (eventName: string, params?: any) => {
  console.log(`[Tracking] ${eventName}`, params);
  
  // Try UTMify
  if (window.utmify && typeof window.utmify.track === 'function') {
    window.utmify.track(eventName, params);
  } else if (window.ut && typeof window.ut.track === 'function') {
    window.ut.track(eventName, params);
  }
  
  // Try Meta Pixel (Facebook)
  if (window.fbq) {
    window.fbq('trackCustom', eventName, params);
  }
};

// --- Types ---

type Species = 'Cachorro' | 'Gato';
type Size = 'Pequeno' | 'Médio' | 'Grande';
type Age = 'Filhote' | 'Adulto' | 'Idoso';
type Problem = 'Sobrepeso' | 'Pelo' | 'Digestão' | 'Saudável';
type Experience = 'Iniciante' | 'Semi-iniciante' | 'Praticante';
type Fear = 'Equilíbrio nutricional' | 'Praticidade' | 'Custo' | 'Alimentos proibidos';

interface Answers {
  species: Species;
  size: Size;
  age: Age;
  problem: Problem;
  experience: Experience;
  fear: Fear;
}

// --- Constants & Copy Data ---

const QUESTIONS = [
  {
    id: 'species',
    question: "Qual é o seu pet?",
    options: [
      { label: 'Cachorro', value: 'Cachorro', icon: Dog },
      { label: 'Gato', value: 'Gato', icon: Cat },
    ]
  },
  {
    id: 'size',
    question: "Qual é o porte?",
    options: [
      { label: 'Pequeno (até 10 kg)', value: 'Pequeno' },
      { label: 'Médio (10–25 kg)', value: 'Médio' },
      { label: 'Grande/Gigante (acima de 25 kg)', value: 'Grande' },
    ]
  },
  {
    id: 'age',
    question: "Qual é a faixa de idade?",
    options: [
      { label: 'Filhote (até 1 ano)', value: 'Filhote' },
      { label: 'Adulto (1–7 anos)', value: 'Adulto' },
      { label: 'Idoso (acima de 7 anos)', value: 'Idoso' },
    ]
  },
  {
    id: 'problem',
    question: "Seu pet tem algum problema de saúde?",
    options: [
      { label: 'Sobrepeso', value: 'Sobrepeso' },
      { label: 'Pelo opaco ou queda excessiva', value: 'Pelo' },
      { label: 'Problemas digestivos (vômito, gases)', value: 'Digestão' },
      { label: 'Está saudável', value: 'Saudável' },
    ]
  },
  {
    id: 'experience',
    question: "Como você alimenta seu pet hoje?",
    options: [
      { label: 'Só ração', value: 'Iniciante' },
      { label: 'Ração + alguns naturais', value: 'Semi-iniciante' },
      { label: 'Já faço dieta natural', value: 'Praticante' },
    ]
  },
  {
    id: 'fear',
    question: "Qual é o seu maior receio sobre a dieta natural?",
    options: [
      { label: 'Não saber se está equilibrada nutricionalmente', value: 'Equilíbrio nutricional' },
      { label: 'Dar muito trabalho', value: 'Praticidade' },
      { label: 'Sair mais caro que a ração', value: 'Custo' },
      { label: 'Oferecer algo proibido sem saber', value: 'Alimentos proibidos' },
    ]
  }
];

// --- Components ---

const ProgressBar = ({ current, total }: { current: number; total: number }) => (
  <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden mb-8">
    <motion.div 
      className="bg-emerald-600 h-full"
      initial={{ width: 0 }}
      animate={{ width: `${(current / total) * 100}%` }}
      transition={{ duration: 0.5 }}
    />
  </div>
);

const QuizStep = ({ 
  step, 
  onAnswer 
}: { 
  step: typeof QUESTIONS[0]; 
  onAnswer: (val: any) => void;
  key?: any;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-xl mx-auto"
    >
      <h2 className="text-2xl md:text-3xl font-serif font-medium text-stone-800 mb-8 text-center">
        {step.question}
      </h2>
      <div className="grid gap-4">
        {step.options.map((option) => (
          <button
            key={option.value}
            onClick={() => onAnswer(option.value)}
            className="flex items-center justify-between p-6 bg-white border-2 border-stone-100 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50 transition-all group text-left shadow-sm"
          >
            <div className="flex items-center gap-4">
              {option.icon && <option.icon className="w-6 h-6 text-stone-400 group-hover:text-emerald-600" />}
              <span className="text-lg font-medium text-stone-700 group-hover:text-emerald-800">
                {option.label}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-stone-300 group-hover:text-emerald-500" />
          </button>
        ))}
      </div>
    </motion.div>
  );
};

const ResultsPage = ({ answers }: { answers: Answers }) => {
  const { species, size, age, problem, experience, fear } = answers;

  const [showUpsell, setShowUpsell] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [dayTimeLeft, setDayTimeLeft] = useState("");

  useEffect(() => {
    if (!showUpsell) return;
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [showUpsell, timeLeft]);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      
      const diff = endOfDay.getTime() - now.getTime();
      if (diff <= 0) {
        setDayTimeLeft("00:00:00");
        return;
      }

      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setDayTimeLeft(
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      );
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Dynamic Headline
  const headline = useMemo(() => {
    const prazo = problem === 'Sobrepeso' ? '21 dias' : problem === 'Pelo' ? '30 dias' : problem === 'Digestão' ? '2 semanas' : 'muito mais tempo';
    const acao = problem === 'Sobrepeso' ? 'pode perder peso com saúde' : 
                 problem === 'Pelo' ? 'Pelo brilhante no seu' : 
                 problem === 'Digestão' ? 'Acabe com os vômitos do seu' : 
                 'Mantenha seu';
    
    if (problem === 'Pelo') return `${acao} ${species} ${size} em ${prazo} — só com a alimentação certa`;
    if (problem === 'Saudável') return `${acao} ${species} ${size} saudável por ${prazo} com dieta natural`;
    return `${acao} ${species} ${size} em ${prazo} com dieta natural`;
  }, [species, size, problem]);

  // Pain Block
  const painBlock = useMemo(() => {
    switch (problem) {
      case 'Sobrepeso':
        return "Você olha para o seu pet, vê que ele está acima do peso e sente aquela culpa de não saber como ajudar. A ração light não resolve, e você não sabe por onde começar sem colocar a saúde dele em risco.";
      case 'Pelo':
        return "O pelo do seu pet está opaco, com queda excessiva, e você já gastou com shampoos e suplementos sem resultado. A maioria dos problemas de pelo começa na alimentação — e ninguém te contou isso.";
      case 'Digestão':
        return "Você já limpou vômito mais vezes do que deveria. Trocou de ração, gastou em consulta, mas o problema volta. A causa quase sempre está na alimentação industrializada.";
      case 'Saudável':
        return "Seu pet está saudável agora — mas ração ultraprocessada tem consequências que aparecem anos depois. Cada dono que migra para a dieta natural diz a mesma coisa: gostaria de ter feito antes.";
    }
  }, [problem]);

  // Bonus Item 3 (Dynamic by Fear)
  const bonus3 = useMemo(() => {
    switch (fear) {
      case 'Equilíbrio nutricional':
        return { name: "Protocolo de transição em 21 dias com checklist diário", desc: "Checklist diário para garantir que a transição seja suave e segura." };
      case 'Praticidade':
        return { name: "30 receitas com preparo em até 15 minutos", desc: "Receitas rápidas para quem não tem tempo a perder na cozinha." };
      case 'Custo':
        return { name: "Tabela de custo por porção por faixa de peso", desc: "Saiba exatamente quanto vai gastar antes mesmo de começar." };
      case 'Alimentos proibidos':
        return { name: "Guia de emergência: o que dar e o que NUNCA dar ao seu pet", desc: "Segurança total para você nunca oferecer algo perigoso por engano." };
    }
  }, [fear]);

  // Testimonials
  const testimonials = useMemo(() => {
    const list = {
      Cachorro: {
        Sobrepeso: [
          { name: "Mariana Silva", city: "São Paulo", state: "SP", pet: "Beagle", text: "O Bob perdeu 1,8 kg em apenas 21 dias. Ele está com muito mais energia e as caminhadas ficaram mais leves.", type: "result" },
          { name: "Ricardo Santos", city: "Curitiba", state: "PR", pet: "Golden Retriever", text: "Achei que daria um trabalhão, mas o guia facilitou tudo. Preparo as porções da semana em 40 minutos.", type: "ease" }
        ],
        Pelo: [
          { name: "Ana Paula", city: "Belo Horizonte", state: "MG", pet: "Shih Tzu", text: "Em 3 semanas o pelo da Mel parou de cair pela casa toda. O brilho é impressionante, parece outro cachorro.", type: "result" },
          { name: "Carlos Lima", city: "Rio de Janeiro", state: "RJ", pet: "Lhasa Apso", text: "As receitas são muito simples. Eu não sabia nada de cozinha e consegui seguir o passo a passo sem erro.", type: "ease" }
        ],
        Digestão: [
          { name: "Juliana Costa", city: "Porto Alegre", state: "RS", pet: "Bulldog Francês", text: "Os vômitos e gases acabaram em 2 semanas. Nunca mais aconteceu aquele desconforto depois de comer.", type: "result" },
          { name: "Marcos Oliveira", city: "Salvador", state: "BA", pet: "Pug", text: "O guia é muito direto ao ponto. Em poucos dias já estava tudo organizado e a rotina ficou super prática.", type: "ease" }
        ],
        Saudável: [
          { name: "Fernanda Lima", city: "Brasília", state: "DF", pet: "Border Collie", text: "Mudei para prevenir e a diferença na disposição foi nítida em 15 dias. Gostaria de ter feito antes.", type: "result" },
          { name: "Pedro Rocha", city: "Recife", state: "PE", pet: "SRD", text: "O planner de 30 dias salvou minha organização. É só seguir o que está escrito e pronto.", type: "ease" }
        ]
      },
      Gato: {
        Sobrepeso: [
          { name: "Beatriz Mello", city: "Campinas", state: "SP", pet: "Persa", text: "Minha gata perdeu 600g em 3 semanas. Ela voltou a pular nos móveis com facilidade, algo que não fazia há tempos.", type: "result" },
          { name: "Lucas Ferreira", city: "Vitória", state: "ES", pet: "Siamês", text: "O guia de porções por peso é perfeito. Não tem erro na hora de servir e ela adora a comida.", type: "ease" }
        ],
        Pelo: [
          { name: "Clara Nunes", city: "Florianópolis", state: "SC", pet: "Angorá", text: "O pelo ficou sedoso e as feridinhas de coceira sumiram em 20 dias. A alimentação certa mudou tudo.", type: "result" },
          { name: "Roberto Alves", city: "Goiânia", state: "GO", pet: "SRD", text: "Muito prático de fazer. Uso ingredientes que já tenho em casa e ele limpa o pratinho sempre.", type: "ease" }
        ],
        Digestão: [
          { name: "Sofia Lima", city: "Manaus", state: "AM", pet: "Maine Coon", text: "Os episódios de vômito de bolas de pelo e ração pararam totalmente em 2 semanas. Ela está muito melhor.", type: "result" },
          { name: "Daniel Silva", city: "Natal", state: "RN", pet: "Siamês", text: "Segui o protocolo de transição e foi super tranquilo. O guia explica cada detalhe com muita clareza.", type: "ease" }
        ],
        Saudável: [
          { name: "Helena Souza", city: "Belém", state: "PA", pet: "SRD", text: "Sinto que estou dando o melhor para ele. A pelagem e o hálito melhoraram muito em apenas 1 mês.", type: "result" },
          { name: "Gabriel Costa", city: "Fortaleza", state: "CE", pet: "Persa", text: "O bônus de alimentos proibidos me deu a segurança que eu precisava para começar sem medo.", type: "ease" }
        ]
      }
    };
    return list[species][problem];
  }, [species, problem]);

  // Anti-objection
  const antiObjection = useMemo(() => {
    switch (fear) {
      case 'Custo':
        return `Para ${species} ${size}, a dieta natural costuma sair igual ou mais barata que uma ração premium. O guia inclui tabela de custo por porção para você calcular antes de começar.`;
      case 'Praticidade':
        return "Todos os cardápios do guia foram criados para quem não tem tempo. A maioria leva menos de 15 minutos e usa ingredientes de qualquer supermercado.";
      case 'Equilíbrio nutricional':
        return "O guia inclui checklist nutricional por fase de vida para que você saiba, refeição a refeição, se o prato está completo — sem precisar de formação em nutrição.";
      case 'Alimentos proibidos':
        return "O Guia de Primeiros Socorros Nutricionais cobre exatamente esse cenário — o que fazer se o pet comer algo errado, com passo a passo por espécie.";
    }
  }, [fear, species, size]);

  // FAQ Dynamic Question
  const faqDynamic = useMemo(() => {
    switch (fear) {
      case 'Custo': return { q: "Sai mais caro que a ração?", a: "Na maioria das vezes, não. Como você usa ingredientes frescos do dia a dia, o custo se equipara a uma ração de boa qualidade, com a vantagem de economizar muito em veterinário no longo prazo." };
      case 'Praticidade': return { q: "Quanto tempo leva para preparar?", a: "Nossas receitas foram desenhadas para o dia a dia corrido. Você gasta cerca de 15 minutos por refeição, ou pode tirar 1 hora na semana para deixar tudo congelado e porcionado." };
      case 'Equilíbrio nutricional': return { q: "Como sei que está nutritivo o suficiente?", a: "O guia segue as diretrizes nutricionais para cada espécie e porte. Além disso, fornecemos um checklist para você conferir se todos os grupos alimentares estão presentes no prato." };
      case 'Alimentos proibidos': return { q: "Como saber o que é proibido para o meu pet?", a: "Você receberá uma lista completa com mais de 80 alimentos classificados. Além disso, o guia de primeiros socorros ensina o que fazer em caso de ingestão acidental." };
    }
  }, [fear]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-20 animate-in fade-in duration-700">
      {/* Countdown Banner at the top */}
      <div className="flex justify-center mb-10">
        <div className="bg-orange-50 border border-orange-200 text-orange-700 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-sm">
          <Clock className="w-5 h-5" />
          <span className="font-bold">Oferta de lançamento válida até hoje às 23h59 — {dayTimeLeft} restantes</span>
        </div>
      </div>

      {/* 1. TAG de diagnóstico */}
      <div className="flex justify-center mb-6">
        <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
          Diagnóstico Concluído: Perfil {problem} Identificado
        </span>
      </div>

      {/* 2. HEADLINE dinâmica */}
      <h1 className="text-4xl md:text-6xl font-serif font-bold text-stone-900 text-center leading-tight mb-8">
        {headline}
      </h1>

      {/* MOCKUP IMAGE */}
      <div className="flex justify-center mb-8">
        <img 
          src="https://i.postimg.cc/LXxXtZ53/Gemini-Generated-Image-oz7jskoz7jskoz7j.png" 
          alt="Mockup do Guia NutriPet Natural" 
          className="max-w-full h-auto rounded-2xl shadow-2xl"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* 3. SUBTÍTULO */}
      <p className="text-xl text-stone-600 text-center mb-12 max-w-2xl mx-auto">
        O plano passo a passo para transformar a saúde do seu melhor amigo com comida de verdade, sem gastar horas na cozinha.
      </p>

      {/* 4. PERFIL IDENTIFICADO */}
      <div className="bg-stone-50 border border-stone-200 rounded-3xl p-8 mb-12">
        <h3 className="text-lg font-bold text-stone-800 mb-4 uppercase tracking-wide">Perfil do seu Pet:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 text-stone-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Espécie: <strong>{species}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-stone-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Porte: <strong>{size}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-stone-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Fase: <strong>{age}</strong></span>
          </div>
          <div className="flex items-center gap-3 text-stone-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <span>Foco: <strong>{problem === 'Saudável' ? 'Prevenção' : problem}</strong></span>
          </div>
        </div>
      </div>

      {/* 5. BLOCO DE DOR */}
      <div className="mb-16 text-center max-w-2xl mx-auto">
        <p className="text-lg text-stone-700 leading-relaxed italic">
          "{painBlock}"
        </p>
        <p className="mt-4 text-stone-800 font-medium">
          A boa notícia é que a solução é muito mais simples do que você imagina.
        </p>
      </div>

      {/* 6. STACK DE VALOR */}
      <div className="space-y-6 mb-12">
        <h2 className="text-3xl font-serif font-bold text-stone-900 text-center mb-8">O que você vai receber hoje:</h2>
        
        <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <Utensils className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Guia Dieta Natural — {species} {size} com foco em {problem}</h4>
              <p className="text-stone-600 text-sm">Cardápios prontos + porções por peso + foco no problema identificado.</p>
            </div>
          </div>
          <span className="text-stone-400 font-mono">R$ 47,00</span>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Lista completa: pode e não pode</h4>
              <p className="text-stone-600 text-sm">Mais de 80 alimentos classificados entre proibidos, perigosos e liberados.</p>
            </div>
          </div>
          <span className="text-stone-400 font-mono">R$ 19,00</span>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <AlertCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900">{bonus3?.name}</h4>
              <p className="text-stone-600 text-sm">{bonus3?.desc}</p>
            </div>
          </div>
          <span className="text-stone-400 font-mono">R$ 13,00</span>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <Clock className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Calendário de Refeições — Planner 30 Dias</h4>
              <p className="text-stone-600 text-sm">Planner visual com checklist de compras e espaço para evolução do pet.</p>
            </div>
          </div>
          <span className="text-stone-400 font-mono">R$ 23,00</span>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <Heart className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Guia de Primeiros Socorros Nutricionais</h4>
              <p className="text-stone-600 text-sm">Passo a passo imediato para reações alérgicas ou ingestão de proibidos.</p>
            </div>
          </div>
          <span className="text-stone-400 font-mono">R$ 17,00</span>
        </div>
      </div>

      {/* 7. ESCOLHA O SEU PLANO */}
      <div className="mb-20">
        <div className="flex flex-col items-center mb-8">
          <h2 className="text-xl font-bold text-stone-400 text-center uppercase tracking-widest">Escolha o seu plano</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Plano Básico */}
          <div className="bg-stone-900 border border-stone-800 rounded-[2rem] p-8 flex flex-col shadow-xl">
            <div className="mb-6">
              <span className="bg-white text-stone-900 px-4 py-1 rounded-full text-sm font-bold">Básico</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Guia Essencial</h3>
            <p className="text-stone-400 mb-8">Para quem quer começar a dieta natural com segurança</p>
            
            <ul className="space-y-4 mb-12 flex-grow">
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-stone-500" />
                <span>Guia por espécie e porte</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-stone-500" />
                <span>Lista pode e não pode</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-stone-500" />
                <span>Protocolo de transição 21 dias</span>
              </li>
            </ul>

            <div className="mb-8">
              <p className="text-stone-500 line-through text-lg">De R$ 47,00</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">R$ 14,90</span>
              </div>
              <p className="text-stone-500 text-sm mt-1">Acesso imediato · 1x</p>
            </div>

            <button 
              onClick={() => {
                sendTrackingEvent('click_plano_basico');
                setShowUpsell(true);
              }}
              className="w-full bg-[#262626] hover:bg-[#333333] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-stone-700"
            >
              Quero o básico
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Plano Completo */}
          <div id="plan-completo" className="bg-stone-900 border-2 border-emerald-500/50 rounded-[2rem] p-8 flex flex-col shadow-2xl shadow-emerald-900/20 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Mais vendido
            </div>
            <div className="mb-6">
              <span className="bg-[#E6F4F1] text-[#2D5A53] px-4 py-1 rounded-full text-sm font-bold">Mais completo</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Guia Completo</h3>
            <p className="text-stone-400 mb-8">Tudo que você precisa para transformar a saúde do seu pet</p>
            
            <ul className="space-y-4 mb-12 flex-grow">
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Guia por espécie e porte</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Lista pode e não pode</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Protocolo de transição 21 dias</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Calendário de refeições 30 dias</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Guia primeiros socorros</span>
              </li>
              <li className="flex items-center gap-3 text-stone-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <span>Receituário especial por porte</span>
              </li>
            </ul>

            <div className="mb-8">
              <p className="text-stone-500 line-through text-lg">De R$ 119,00</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-emerald-500">R$ 27,90</span>
              </div>
              <p className="text-stone-500 text-sm mt-1">Acesso imediato · 1x</p>
            </div>

            <a 
              href="https://pay.cakto.com.br/3d75g78_814431"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sendTrackingEvent('InitiateCheckout', { plan: 'completo', price: 27.90 })}
              className="w-full bg-[#262626] hover:bg-[#333333] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-stone-700"
            >
              Quero o completo
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </div>
        <p className="text-center text-stone-500 text-sm mt-8">
          Compra 100% segura · Garantia de 30 dias · Acesso imediato por e-mail
        </p>
      </div>

      {/* Upsell Popup */}
      <AnimatePresence>
        {showUpsell && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-stone-900 border border-stone-800 rounded-[2.5rem] p-8 md:p-12 max-w-2xl w-full relative overflow-hidden shadow-2xl"
            >
              <div className="relative z-10">
                <div className="mb-6">
                  <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-sm font-bold">Oferta exclusiva — apenas agora</span>
                </div>

                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">
                  Antes de ir, aproveite o Guia Completo por quase o mesmo preço
                </h3>

                <p className="text-stone-400 mb-8 text-lg">
                  Você está levando o básico por R$ 14,90. Por apenas <span className="text-white font-bold">R$ 5,00 a mais</span> você leva tudo:
                </p>

                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-stone-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>Tudo do plano básico que você já escolheu</span>
                  </li>
                  <li className="flex items-center gap-3 text-stone-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>+ Calendário de refeições 30 dias</span>
                  </li>
                  <li className="flex items-center gap-3 text-stone-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>+ Guia de primeiros socorros nutricionais</span>
                  </li>
                  <li className="flex items-center gap-3 text-stone-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span>+ Receituário especial por porte</span>
                  </li>
                </ul>

                <div className="flex items-center gap-4 mb-8">
                  <span className="text-stone-500 line-through text-xl">R$ 27,90</span>
                  <span className="text-4xl font-bold text-emerald-500">R$ 19,90</span>
                  <span className="bg-emerald-900/30 text-emerald-400 px-3 py-1 rounded-lg text-sm font-bold border border-emerald-500/20">
                    Você economiza R$ 8,00 agora
                  </span>
                </div>

                <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mb-8 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-orange-500" />
                  <span className="text-orange-500 font-bold">Oferta expira em {formatTime(timeLeft)}</span>
                </div>

                <div className="space-y-4">
                  <a 
                    href="https://pay.cakto.com.br/qjmv4ry_818519"
                    onClick={() => sendTrackingEvent('InitiateCheckout', { plan: 'completo_upsell', price: 19.90 })}
                    className="w-full bg-[#262626] hover:bg-[#333333] text-white font-bold py-5 rounded-xl flex items-center justify-center gap-2 transition-all text-lg border border-stone-700"
                  >
                    Sim, quero o completo por R$ 19,90
                    <ArrowRight className="w-5 h-5" />
                  </a>
                  <a 
                    href="https://pay.cakto.com.br/32zgf75_818515"
                    onClick={() => sendTrackingEvent('InitiateCheckout', { plan: 'basico', price: 14.90 })}
                    className="w-full bg-[#262626] hover:bg-[#333333] text-stone-400 font-bold py-4 rounded-xl transition-all border border-stone-800 flex items-center justify-center"
                  >
                    Não, prefiro ficar só com o básico por R$ 14,90
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 8. 2 DEPOIMENTOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {testimonials.map((t, i) => (
          <div key={i} className="bg-stone-50 p-8 rounded-3xl border border-stone-100 relative">
            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
            </div>
            <p className="text-stone-700 italic mb-6 leading-relaxed">"{t.text}"</p>
            <div>
              <p className="font-bold text-stone-900">{t.name}</p>
              <p className="text-stone-500 text-sm">{t.pet} • {t.city}, {t.state}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA APÓS DEPOIMENTOS */}
      <div className="flex flex-col items-center mb-20">
        <a 
          href="#plan-completo"
          onClick={() => sendTrackingEvent('click_scroll_to_plans')}
          className="w-full max-w-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-emerald-900/20 group"
        >
          <span className="text-lg">Quero começar hoje</span>
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </a>
        <p className="text-stone-500 text-sm mt-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          Acesso imediato e garantia de 30 dias
        </p>
      </div>

      {/* 11. GARANTIA - Improved Premium Design */}
      <div className="max-w-xl mx-auto mb-20">
        <div className="bg-stone-900 text-white rounded-[2.5rem] p-12 text-center relative overflow-hidden shadow-2xl border border-white/5">
          {/* Subtle background glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 blur-[100px] rounded-full" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-emerald-500/10 blur-[100px] rounded-full" />
          
          <div className="relative z-10">
            <div className="w-24 h-24 mx-auto mb-8 bg-stone-800 rounded-full flex items-center justify-center border border-white/10 shadow-inner">
              <ShieldCheck className="w-12 h-12 text-emerald-400" />
            </div>
            
            <h3 className="text-3xl font-serif font-bold mb-6 tracking-tight">
              Garantia incondicional <br />
              <span className="text-emerald-400 italic">de 30 dias</span>
            </h3>
            
            <div className="w-12 h-1 bg-emerald-500/30 mx-auto mb-8 rounded-full" />
            
            <p className="text-stone-400 text-lg leading-relaxed max-w-md mx-auto">
              Se por qualquer motivo você não gostar do guia, devolvemos <span className="text-white font-bold">100% do valor</span>. 
              Sem perguntas, sem burocracia. O risco é todo nosso.
            </p>
          </div>
        </div>
      </div>

      {/* 12. ANTI-OBJEÇÃO */}
      <div className="mb-20 text-center max-w-2xl mx-auto">
        <h3 className="text-2xl font-serif font-bold text-stone-900 mb-4">Ainda com dúvida?</h3>
        <p className="text-stone-600 leading-relaxed">
          {antiObjection}
        </p>
      </div>

      {/* 13. UPSELL HINT */}
      <div className="text-center mb-20 opacity-60">
        <p className="text-sm text-stone-400 uppercase tracking-widest">Acesso imediato via E-mail e WhatsApp</p>
      </div>

      {/* 13.5 QUEM SOU EU */}
      <section className="who-section">
        <div className="who-left">
          <div className="who-eyebrow">Quem está por trás do guia</div>
          <h2 className="who-title">Quem é a Dra. <i>Ana Silva</i>?</h2>
          
          <p className="who-p">
            Prazer, eu sou a <b>Ana</b>, médica veterinária especialista em nutrição animal e tutora apaixonada por mostrar que a alimentação natural é o maior presente que você pode dar ao seu pet.
          </p>
          
          <p className="who-p">
            Passei mais de <b>8 anos</b> dentro de clínicas e consultórios atendendo cães e gatos com problemas que a maioria dos tutores não associava à alimentação: sobrepeso, pelo opaco, vômitos crônicos, energia baixa. Em quase todos os casos, <b>a raiz do problema estava no prato.</b>
          </p>
          
          <p className="who-p">
            Percebi que a maioria dos tutores não mudava a alimentação do pet não por falta de amor, mas por <b>falta de orientação acessível.</b> Informação técnica existia — mas era cara, complicada e inacessível para quem não tem formação na área.
          </p>
          
          <p className="who-p">
            Foi por isso que criei o Guia Dieta Natural — um material simples, científico e personalizado por espécie e porte — para que qualquer tutor, mesmo sem tempo ou conhecimento prévio, consiga transformar a saúde do pet com segurança e propósito.
          </p>
          
          <p className="who-p">
            <b>Meu objetivo é simples:</b> democratizar a nutrição animal e mostrar que comida de verdade é a medicina preventiva mais eficaz e mais acessível que existe.
          </p>
          
          <div className="who-credentials">
            <div className="who-cred-item">
              <div className="who-icon-box">
                <svg viewBox="0 0 16 16" fill="none" stroke="#5DCAA5" stroke-width="1.5" width="14" height="14">
                  <path d="M8 1l1.5 3 3.5.5-2.5 2.5.5 3.5L8 9l-3 1.5.5-3.5L3 4.5l3.5-.5z"/>
                </svg>
              </div>
              <div className="who-cred-content">
                <div className="who-cred-title">Médica Veterinária — CRMV ativo</div>
                <div className="who-cred-subtitle">Graduação em Medicina Veterinária</div>
              </div>
            </div>
            
            <div className="who-cred-item">
              <div className="who-icon-box">
                <svg viewBox="0 0 16 16" fill="none" stroke="#5DCAA5" stroke-width="1.5" width="14" height="14">
                  <rect x="2" y="3" width="12" height="10" rx="1.5"/>
                  <path d="M5 7h6M5 10h4"/>
                </svg>
              </div>
              <div className="who-cred-content">
                <div className="who-cred-title">Especialista em Nutrição Animal</div>
                <div className="who-cred-subtitle">Pós-graduação com foco em cães e gatos</div>
              </div>
            </div>
            
            <div className="who-cred-item">
              <div className="who-icon-box">
                <svg viewBox="0 0 16 16" fill="none" stroke="#5DCAA5" stroke-width="1.5" width="14" height="14">
                  <path d="M8 2C5.2 2 3 4.2 3 7c0 3.5 5 9 5 9s5-5.5 5-9c0-2.8-2.2-5-5-5z"/>
                  <circle cx="8" cy="7" r="1.5"/>
                </svg>
              </div>
              <div className="who-cred-content">
                <div className="who-cred-title">8 anos de atendimento clínico</div>
                <div className="who-cred-subtitle">Cães e gatos com foco em nutrição funcional</div>
              </div>
            </div>
            
            <div className="who-cred-item">
              <div className="who-icon-box">
                <svg viewBox="0 0 16 16" fill="none" stroke="#5DCAA5" stroke-width="1.5" width="14" height="14">
                  <path d="M2 8l4 4 8-8"/>
                </svg>
              </div>
              <div className="who-cred-content">
                <div className="who-cred-title">+12.000 pets orientados</div>
                <div className="who-cred-subtitle">Com o método de dieta natural</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="who-right">
          <div className="who-photo-container">
            <div className="who-photo-placeholder">
              <svg viewBox="0 0 48 48" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" width="40" height="40">
                <circle cx="24" cy="18" r="8"/>
                <path d="M8 42c0-8.8 7.2-16 16-16s16 7.2 16 16"/>
              </svg>
              <span>Adicione sua foto profissional aqui</span>
            </div>
            <img id="foto-dra" src="https://i.postimg.cc/Hn6HrN2m/Gemini-Generated-Image-zds50ezds50ezds5.png" 
                 referrerPolicy="no-referrer"
                 style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'top',position:'absolute',top:0,left:0}}
                 onError={(e) => (e.currentTarget.style.display='none')} />
          </div>
          
          <div className="who-stats-grid">
            <div className="who-stat-card">
              <div className="who-stat-number">8+</div>
              <div className="who-stat-label">anos de experiência clínica</div>
            </div>
            <div className="who-stat-card">
              <div className="who-stat-number">12k</div>
              <div className="who-stat-label">pets orientados</div>
            </div>
            <div className="who-stat-card">
              <div className="who-stat-number">100%</div>
              <div className="who-stat-label">baseado em ciência</div>
            </div>
            <div className="who-stat-card">
              <div className="who-stat-number">21d</div>
              <div className="who-stat-label">para ver resultado</div>
            </div>
          </div>
        </div>
      </section>

      {/* 14. FAQ */}
      <div className="max-w-2xl mx-auto mb-20">
        <h3 className="text-3xl font-serif font-bold text-stone-900 text-center mb-10">Perguntas Frequentes</h3>
        <div className="space-y-4">
          {[
            { q: "Precisa saber cozinhar?", a: "Não! As receitas são extremamente simples e usam métodos básicos como cozimento no vapor ou refogados rápidos." },
            { q: "O guia é para raça específica?", a: "O guia atende todas as raças, pois os cálculos são baseados no porte e peso do seu pet." },
            { q: "Como recebo após a compra?", a: "Imediatamente após a confirmação do pagamento, você recebe os dados de acesso no seu e-mail e um link direto no WhatsApp." },
            { q: "Como funciona a garantia?", a: "Basta nos enviar um e-mail em até 30 dias após a compra e faremos o estorno total do seu investimento." },
            faqDynamic
          ].map((item, i) => (
            <div key={i} className="border-b border-stone-200 pb-4">
              <h4 className="font-bold text-stone-800 flex items-center gap-2 mb-2">
                <HelpCircle className="w-4 h-4 text-emerald-500" />
                {item?.q}
              </h4>
              <p className="text-stone-600 text-sm leading-relaxed pl-6">{item?.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* NEW FOOTER BLOCK */}
      <footer className="mt-20 -mx-4 md:-mx-8 lg:-mx-12 overflow-hidden">
        {/* Main Footer Content */}
        <div className="bg-[#064e3b] py-10 px-4 text-center text-white/70">
          <div className="max-w-4xl mx-auto">
            {/* Logo Section */}
            <div className="flex flex-col items-center mb-6">
              <div className="flex items-center gap-2 text-white text-xl font-bold mb-1">
                <Heart className="w-4 h-4 fill-white" />
                NutriPet Natural
              </div>
              <p className="text-[11px]">Alimentação natural para cães e gatos · Desde 2022</p>
            </div>

            {/* Pills Section */}
            <div className="flex flex-wrap justify-center gap-2 mb-2">
              {["Compra segura SSL", "Acesso imediato", "Produto digital", "+12.000 pets atendidos"].map((pill) => (
                <span key={pill} className="bg-white/5 border border-white/10 px-3 py-1.5 text-[10px] font-medium">
                  {pill}
                </span>
              ))}
            </div>
            <div className="flex justify-center mb-8">
              <span className="bg-white/5 border border-white/10 px-3 py-1.5 text-[10px] font-medium">
                Não substitui veterinário
              </span>
            </div>

            {/* Copyright & Info */}
            <div className="space-y-1.5 text-[10px]">
              <p>© 2026 NutriPet Natural · Todos os direitos reservados</p>
              <p>CNPJ: 28.428.118/0763-37</p>
              
              <div className="flex justify-center gap-4 pt-3">
                <a href="#" className="hover:text-white transition-colors">Política de Privacidade</a>
                <a href="#" className="hover:text-white transition-colors">Termos de Uso</a>
                <a href="#" className="hover:text-white transition-colors">Contato</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (value: any) => {
    const currentQuestion = QUESTIONS[step];
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    if (step < QUESTIONS.length - 1) {
      sendTrackingEvent(`quiz_step_${currentQuestion.id}`, { answer: value });
      setStep(step + 1);
    } else {
      sendTrackingEvent(`quiz_step_${currentQuestion.id}`, { answer: value });
      sendTrackingEvent('Lead', { ...newAnswers });
      setShowResults(true);
    }
  };

  const currentQuestion = useMemo(() => {
    const q = { ...QUESTIONS[step] };
    if (q.id === 'size' && answers.species === 'Gato') {
      q.options = q.options.map(opt => {
        if (opt.value === 'Pequeno') {
          return { ...opt, label: 'Pequeno (até 3 kg)' };
        }
        if (opt.value === 'Médio') {
          return { ...opt, label: 'Médio (3–6 kg)' };
        }
        if (opt.value === 'Grande') {
          return { ...opt, label: 'Grande (acima de 6 kg)' };
        }
        return opt;
      });
    }
    return q;
  }, [step, answers.species]);

  if (showResults) {
    return (
      <div className="min-h-screen bg-white font-sans text-stone-900">
        <ResultsPage answers={answers as Answers} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full mb-6">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Quiz de Saúde Pet</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">
            Descubra a dieta ideal para o seu pet
          </h1>
          <p className="text-stone-500">
            Responda 6 perguntas rápidas e receba um diagnóstico personalizado.
          </p>
        </div>

        {/* Progress */}
        <ProgressBar current={step + 1} total={QUESTIONS.length} />

        {/* Quiz Content */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-stone-200/50 border border-stone-100">
          <AnimatePresence mode="wait">
            <QuizStep 
              key={step}
              step={currentQuestion} 
              onAnswer={handleAnswer} 
            />
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <p className="text-center text-stone-400 text-xs mt-8 flex items-center justify-center gap-2">
          <ShieldCheck className="w-3 h-3" />
          Seus dados estão seguros e serão usados apenas para o diagnóstico.
        </p>
      </div>
    </div>
  );
}

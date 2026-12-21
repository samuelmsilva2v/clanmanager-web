export type Situacao = 'ATIVO' | 'AUSENTE' | 'EX_MEMBRO';
export type AceitaDeVolta = 'SIM' | 'NAO' | 'AVALIAR';

export interface Conta {
  tag: string;
  nome: string;
  cv: number;
  cargo: string | null;
  noCla: boolean;
}

/** Datas sem hora vêm como AAAA-MM-DD; instantes, em ISO. */
export interface Pessoa {
  id: string;
  nome: string;
  whatsapp: string | null;
  situacao: Situacao;
  ausenteAte: string | null;
  cargo: string | null;
  noClaDesde: string | null;
  saiuEm: string | null;
  saidaMotivo: string | null;
  aceitaDeVolta: AceitaDeVolta | null;
  contaPrincipal: string | null;
  contas: Conta[];
  alertas: string[];
}

export type PessoaForm = Pick<
  Pessoa,
  'nome' | 'whatsapp' | 'ausenteAte' | 'saidaMotivo' | 'aceitaDeVolta'
>;

export interface Membros {
  pessoas: Pessoa[];
  semDono: Conta[];
}

export interface NoMes {
  conta: string;
  mes: string;
  total: number;
}

export interface Historico {
  guerras: {
    conta: string;
    adversario: string;
    fim: string;
    encerrada: boolean;
    ataques: number;
    limite: number;
    estrelas: number;
    destruicaoMedia: number;
  }[];
  liga: {
    conta: string;
    temporada: string;
    dias: number;
    ataques: number;
    estrelas: number;
    destruicaoMedia: number;
  }[];
  raides: { conta: string; inicio: string; ataques: number; limite: number; ouro: number }[];
  jogos: NoMes[];
  doacoes: NoMes[];
}

export interface Ficha {
  pessoa: Pessoa;
  observacoes: { id: string; criadaEm: string; texto: string }[];
  historico: Historico;
}

export interface LadoDaGuerra {
  nome: string;
  estrelas: number;
  destruicao: number;
  ataques: number;
}

/** Sem `pessoaId`, é uma conta sem dono, com o nome do jogo. */
export interface Pendente {
  pessoaId: string | null;
  nome: string;
  whatsapp: string | null;
  ausenteAte: string | null;
  feitos: number;
  restantes: number;
  contas: { tag: string; nome: string; cv: number; feitos: number; restantes: number }[];
}

export interface GuerraAtual {
  estado: 'PREPARACAO' | 'EM_ANDAMENTO' | 'ENCERRADA';
  parcial: boolean;
  inicio: string;
  fim: string;
  tamanho: number;
  ataquesPorConta: number;
  nos: LadoDaGuerra;
  eles: LadoDaGuerra;
  pendentes: Pendente[];
  ataques: {
    ordem: number;
    conta: string;
    pessoa: string | null;
    alvoPosicao: number;
    alvo: string;
    alvoCv: number;
    estrelas: number;
    destruicao: number;
  }[];
}

export interface Liga {
  temporada: string;
  encerrada: boolean;
  dia: number;
  dias: number;
  /** Nula enquanto as guerras não forem sorteadas. */
  guerra: GuerraAtual | null;
  proxima: {
    dia: number;
    inicio: string;
    contas: { nome: string; cv: number; pessoa: string | null }[];
  } | null;
  classificacao: {
    nome: string;
    nosso: boolean;
    estrelas: number;
    destruicao: number;
    vitorias: number;
  }[];
  resumo: {
    nome: string;
    cv: number;
    pessoa: string | null;
    dias: number;
    ataques: number;
    perdidos: number;
    estrelas: number;
    destruicaoMedia: number;
  }[];
}

export interface LigaDoCla {
  nome: string | null;
  temporadas: Liga[];
}

export interface Mudanca {
  id: string;
  tipo: 'ENTROU' | 'SAIU' | 'PROMOVIDO' | 'REBAIXADO' | 'NOME';
  detectadaEm: string;
  conta: Conta;
  pessoaId: string | null;
  pessoa: string | null;
  de: string | null;
  para: string | null;
}

export interface Raide {
  inicio: string;
  fim: string;
  encerrada: boolean;
  parcial: boolean;
  ouro: number;
  ataques: number;
  distritos: number;
  concluidas: number;
  /** De quem fez os 6 ataques; nula até o jogo fechar a conta. */
  medalhas: number | null;
  /** Nula nas raides antigas, que a API do jogo não detalha. */
  participantes:
    | {
        conta: string;
        pessoa: string | null;
        exMembro: boolean;
        ataques: number;
        limite: number;
        ouro: number;
      }[]
    | null;
}

/** `pendentes` é da primeira raide; sem distritos, a Capital não foi liberada. */
export interface Capital {
  liga: string;
  trofeus: number;
  distritos: { id: number; nome: string; nivel: number }[];
  raides: Raide[];
  pendentes: Pendente[];
}

export interface PontosDaConta {
  tag: string;
  nome: string;
  cv: number;
  pessoaId: string | null;
  pessoa: string | null;
  secundaria: boolean;
  exMembro: boolean;
  pontos: number;
  parcial: boolean;
}

export interface EdicaoDosJogos {
  mes: string;
  inicio: string;
  fim: string;
  total: number;
  exigidas: number;
  cumpriram: number;
  contas: PontosDaConta[];
}

export interface JogosDoCla {
  minimo: number;
  proximoInicio: string;
  edicoes: EdicaoDosJogos[];
}

export interface Coleta {
  inicio: string;
  fim: string;
  sucesso: boolean;
  erros: string[];
}

export interface SituacaoDaColeta {
  ultima: Coleta | null;
  ultimaComSucesso: string | null;
  /** Mais de um dia sem coleta, do mais recente para o mais antigo. */
  lacunas: { de: string; ate: string }[];
}

export interface Regras {
  jogosMinimo: number;
  ataquesNaRaide: number;
  doacoesNoMes: number;
  diasNoCla: number;
  diasSemAtividade: number;
}

export interface Requisito {
  estado: 'CUMPRIDO' | 'NAO_CUMPRIDO' | 'SEM_DADOS' | 'IGNORADO';
  detalhe: string;
}

export interface Candidato {
  pessoaId: string;
  nome: string;
  participa: boolean;
  grupo: 'APTO' | 'DECIDIR' | 'NAO_APTO';
  impedimento: string | null;
  ajuste: { incluir: boolean; motivo: string } | null;
  requisitos: Record<'guerra' | 'raide' | 'jogos' | 'doacoes' | 'tempoDeCla', Requisito>;
}

export interface SorteioRealizado {
  mes: string;
  realizadoEm: string;
  motivo: string | null;
  vencedor: string;
  participantes: string[];
}

export interface Sorteio {
  mes: string;
  aPartirDe: string;
  liberado: boolean;
  contasSemDono: number;
  candidatos: Candidato[];
  /** Todos os meses, do mais recente para o mais antigo; em cada mês vale o primeiro. */
  realizados: SorteioRealizado[];
}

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
  restantes: number;
  contas: { tag: string; nome: string; cv: number; restantes: number }[];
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

export interface Coleta {
  inicio: string;
  fim: string;
  sucesso: boolean;
  erros: string[];
}

export interface SituacaoDaColeta {
  ultima: Coleta | null;
  ultimaComSucesso: string | null;
}

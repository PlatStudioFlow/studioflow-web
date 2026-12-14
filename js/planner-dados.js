// ============================================================
// STUDIO REINO — Planner de conteúdo mensal
// Nichos, datas comemorativas e o gerador de ideias SEM IA.
// O gerador sem IA funciona na hora e sem custo. Quando a função
// de IA (gerar-conteudo) está ligada, a IA escreve as ideias e
// este arquivo só monta os dias e as datas do mês.
// ============================================================

// ---------- NICHOS ----------
// n(nome, público, serviços (com artigo), temas, [dia da profissão 'MM-DD', nome do dia])
const n = (nome, publico, servicos, temas, dia) => ({ nome, publico, servicos, temas, dia });

export const GRUPOS = [
  { id: 'beleza', nome: 'Beleza e estética', nichos: [
    n('Salão de beleza', 'clientes', ['o corte', 'a coloração', 'a escova', 'o tratamento capilar', 'as mechas'], ['cuidados com os fios em casa', 'tendências de cor da estação', 'como escolher o corte pelo formato do rosto', 'como manter a cor por mais tempo']),
    n('Barbearia', 'clientes', ['o corte degradê', 'a barba completa', 'a pigmentação', 'a sobrancelha masculina'], ['como manter o corte em dia', 'cuidados com a barba', 'cortes em alta', 'produtos certos para cada tipo de cabelo']),
    n('Manicure e nail designer', 'clientes', ['o alongamento em gel', 'a esmaltação em gel', 'a nail art', 'a manutenção'], ['como fazer a unha durar mais', 'cores da estação', 'cuidados com as cutículas', 'gel ou fibra: qual escolher']),
    n('Sobrancelhas e cílios', 'clientes', ['o design de sobrancelhas', 'a henna', 'o lash lifting', 'a extensão de cílios', 'a micropigmentação'], ['formato ideal para cada rosto', 'cuidados depois do procedimento', 'erros que afinam demais a sobrancelha', 'quanto tempo dura cada procedimento']),
    n('Maquiadora', 'clientes', ['a maquiagem social', 'a maquiagem de noiva', 'a maquiagem para formatura', 'o curso de automaquiagem'], ['preparação da pele antes da make', 'como a make dura a festa toda', 'tendências de maquiagem', 'make para foto e vídeo']),
    n('Estética facial e corporal', 'clientes', ['a limpeza de pele', 'a drenagem linfática', 'o peeling', 'a massagem modeladora', 'o protocolo de tratamento'], ['rotina de cuidados com a pele', 'protetor solar no dia a dia', 'mitos sobre celulite', 'quando começar a cuidar da pele']),
    n('Harmonização facial', 'pacientes', ['o botox', 'o preenchimento labial', 'os bioestimuladores', 'a harmonização completa'], ['resultado natural x exagerado', 'cuidados antes e depois', 'quanto tempo dura o resultado', 'como escolher um profissional seguro']),
    n('Depilação', 'clientes', ['a depilação a laser', 'a depilação com cera', 'o pacote de sessões'], ['cuidados com a pele depois da depilação', 'laser no verão: pode?', 'quantas sessões são necessárias', 'pelos encravados']),
    n('Spa e massoterapia', 'clientes', ['a massagem relaxante', 'o day spa', 'a pedra quente', 'a reflexologia'], ['benefícios da massagem', 'como aliviar a tensão do dia a dia', 'presentear com um dia de spa', 'autocuidado na rotina']),
    n('Tatuagem e piercing', 'clientes', ['a tatuagem fine line', 'a cobertura de tatuagem', 'o piercing', 'o projeto autoral'], ['cuidados com a tatuagem nova', 'como escolher o lugar da tattoo', 'dor: mito ou verdade', 'como funciona um orçamento de tattoo']),
  ]},
  { id: 'saude', nome: 'Saúde', nichos: [
    n('Dentista / clínica odontológica', 'pacientes', ['o clareamento', 'as lentes de contato dental', 'o aparelho ortodôntico', 'o implante', 'a limpeza'], ['como escovar do jeito certo', 'sensibilidade nos dentes', 'quando trocar a escova', 'mitos sobre clareamento'], ['10-25', 'Dia do Dentista']),
    n('Médico / clínica médica', 'pacientes', ['a consulta', 'o check-up', 'os exames de rotina', 'a telemedicina'], ['sinais de alerta que não devem ser ignorados', 'check-up anual', 'hábitos para uma vida saudável', 'dúvidas mais comuns no consultório'], ['10-18', 'Dia do Médico']),
    n('Psicólogo(a)', 'pacientes', ['a terapia individual', 'a terapia de casal', 'o atendimento online', 'a primeira sessão'], ['ansiedade no dia a dia', 'como saber se é hora de fazer terapia', 'autoestima', 'limites nas relações'], ['08-27', 'Dia do Psicólogo']),
    n('Nutricionista', 'pacientes', ['a consulta nutricional', 'o plano alimentar', 'o acompanhamento online', 'a bioimpedância'], ['lanches práticos e saudáveis', 'mitos sobre dieta', 'como ler rótulos', 'hidratação no dia a dia'], ['08-31', 'Dia do Nutricionista']),
    n('Fisioterapeuta', 'pacientes', ['a fisioterapia ortopédica', 'o RPG', 'a pilates clínico', 'a reabilitação pós-cirurgia'], ['postura no trabalho', 'dor nas costas', 'alongamentos simples', 'como evitar lesões'], ['10-13', 'Dia do Fisioterapeuta']),
    n('Podólogo(a)', 'pacientes', ['o tratamento de unha encravada', 'a podoprofilaxia', 'o tratamento de micose', 'a órtese para unhas'], ['cuidados com os pés', 'como cortar as unhas do jeito certo', 'pés de quem tem diabetes', 'calos e rachaduras']),
    n('Enfermagem / furo humanizado', 'mães e famílias', ['o furo humanizado em bebês', 'o furo humanizado em adultos', 'a aplicação de injetáveis', 'o atendimento domiciliar'], ['com quantos meses furar a orelha do bebê', 'cuidados depois do furo', 'como escolher o brinco certo', 'diferença entre pistola e furo humanizado'], ['05-12', 'Dia do Enfermeiro']),
    n('Fonoaudiólogo(a)', 'pacientes', ['a terapia de fala', 'a avaliação auditiva', 'a fono para crianças', 'a fono para voz profissional'], ['quando a criança deve começar a falar', 'cuidados com a voz', 'gagueira', 'sinais de perda auditiva']),
    n('Farmácia', 'clientes', ['a aferição de pressão', 'a entrega em casa', 'os dermocosméticos', 'o programa de descontos'], ['uso correto de medicamentos', 'protetor solar', 'kit de primeiros socorros', 'vitaminas: quando usar'], ['01-20', 'Dia do Farmacêutico']),
    n('Ótica', 'clientes', ['os óculos de grau', 'os óculos de sol', 'as lentes multifocais', 'o exame de vista'], ['como escolher a armação pelo rosto', 'luz azul e telas', 'cuidados com as lentes', 'óculos de sol com proteção de verdade']),
    n('Clínica veterinária', 'tutores', ['a consulta veterinária', 'a vacinação', 'a castração', 'o check-up do pet'], ['calendário de vacinas', 'alimentos proibidos para pets', 'sinais de que o pet não está bem', 'cuidados no calor'], ['09-09', 'Dia do Veterinário']),
  ]},
  { id: 'fitness', nome: 'Fitness e bem-estar', nichos: [
    n('Academia', 'alunos', ['a musculação', 'as aulas coletivas', 'a avaliação física', 'o plano anual'], ['como começar a treinar', 'treino x alimentação', 'erros comuns na execução', 'constância nos treinos'], ['09-01', 'Dia do Profissional de Educação Física']),
    n('Personal trainer', 'alunos', ['o treino personalizado', 'a consultoria online', 'o treino em grupo', 'a avaliação física'], ['treino em casa sem equipamento', 'como não desistir', 'exercícios para iniciantes', 'descanso também é treino'], ['09-01', 'Dia do Profissional de Educação Física']),
    n('Pilates', 'alunos', ['o pilates em aparelhos', 'o pilates solo', 'a aula experimental', 'o pilates para gestantes'], ['postura no dia a dia', 'benefícios do pilates', 'pilates para dor nas costas', 'respiração']),
    n('Crossfit / treino funcional', 'alunos', ['a aula de funcional', 'o WOD', 'a turma para iniciantes', 'o treino em dupla'], ['como evoluir com segurança', 'mobilidade', 'comunidade e motivação', 'escalar o treino para o seu nível']),
    n('Yoga e meditação', 'alunos', ['a aula de yoga', 'a meditação guiada', 'o retiro', 'a aula online'], ['respiração para ansiedade', 'posturas para iniciantes', 'como criar o hábito de meditar', 'yoga para flexibilidade']),
    n('Artes marciais', 'alunos', ['a aula de jiu-jitsu', 'a aula de muay thai', 'a turma infantil', 'a aula experimental'], ['disciplina e respeito', 'defesa pessoal', 'benefícios para crianças', 'graduação e faixas']),
    n('Escola de dança', 'alunos', ['a aula de dança', 'a turma iniciante', 'a coreografia de casamento', 'o espetáculo de fim de ano'], ['dança para quem tem vergonha', 'benefícios da dança', 'estilos de dança', 'evolução dos alunos']),
  ]},
  { id: 'alimentacao', nome: 'Alimentação', nichos: [
    n('Restaurante', 'clientes', ['o prato do dia', 'o almoço executivo', 'o cardápio de fim de semana', 'o delivery'], ['ingredientes frescos', 'harmonização de pratos', 'pratos mais pedidos', 'história da casa'], ['10-20', 'Dia do Chef de Cozinha']),
    n('Hamburgueria', 'clientes', ['o burger da casa', 'o combo', 'o lançamento do mês', 'o delivery'], ['ponto da carne', 'montagem do burger', 'molhos da casa', 'batata perfeita'], ['05-28', 'Dia do Hambúrguer']),
    n('Pizzaria', 'clientes', ['a pizza da casa', 'o rodízio', 'a pizza doce', 'o delivery'], ['massa de longa fermentação', 'forno e ponto da pizza', 'sabores mais pedidos', 'combinações inusitadas'], ['07-10', 'Dia da Pizza']),
    n('Cafeteria', 'clientes', ['o café especial', 'o brunch', 'os cafés gelados', 'a vitrine de doces'], ['métodos de preparo de café', 'grãos e torras', 'café ideal para cada momento', 'arte no café'], ['10-01', 'Dia Internacional do Café']),
    n('Padaria e confeitaria', 'clientes', ['o pão artesanal', 'o café da manhã', 'as tortas', 'as encomendas'], ['fermentação natural', 'pão quentinho saindo do forno', 'doces da vitrine', 'encomendas para festas'], ['07-08', 'Dia do Padeiro']),
    n('Doceria / bolos personalizados', 'clientes', ['o bolo personalizado', 'os docinhos de festa', 'a caixa de presente', 'o bolo de pote'], ['como escolher o bolo da festa', 'quantos docinhos por convidado', 'tendências de bolos', 'decoração de mesa de doces'], ['07-07', 'Dia Mundial do Chocolate']),
    n('Marmitaria / comida saudável', 'clientes', ['o kit de marmitas', 'o cardápio low carb', 'o plano semanal', 'a entrega programada'], ['comer bem com a rotina corrida', 'como congelar e descongelar', 'cardápio da semana', 'praticidade sem perder sabor']),
    n('Açaí e sorveteria', 'clientes', ['o açaí da casa', 'o sundae', 'os sabores do mês', 'o delivery'], ['combinações de complementos', 'sabores mais pedidos', 'refrescar no calor', 'novidades da vitrine'], ['09-23', 'Dia do Sorvete']),
    n('Bar e choperia', 'clientes', ['o happy hour', 'os petiscos', 'a música ao vivo', 'os drinks da casa'], ['drinks clássicos', 'petiscos para dividir', 'programação da semana', 'ambiente para os amigos'], ['07-20', 'Dia do Amigo']),
    n('Food truck', 'clientes', ['o lanche da casa', 'o evento particular', 'o cardápio da semana', 'a localização do dia'], ['onde estaremos esta semana', 'preparo na hora', 'lanches mais pedidos', 'food truck em festas']),
    n('Buffet', 'clientes', ['o buffet de festas', 'o coffee break', 'o cardápio de casamento', 'a degustação'], ['quantidade de comida por convidado', 'tendências de cardápio', 'organização do serviço', 'cardápio para cada tipo de festa']),
  ]},
  { id: 'moda', nome: 'Moda e varejo', nichos: [
    n('Loja de roupas femininas', 'clientes', ['a nova coleção', 'os looks da semana', 'as peças básicas', 'a promoção da semana'], ['como montar looks com poucas peças', 'tendências da estação', 'looks para o trabalho', 'como escolher o tamanho certo']),
    n('Moda masculina', 'clientes', ['a nova coleção', 'as camisas', 'os looks casuais', 'a alfaiataria'], ['peças básicas que todo homem precisa', 'look para cada ocasião', 'combinação de cores', 'caimento certo']),
    n('Moda infantil', 'mães e pais', ['a nova coleção infantil', 'os looks de festa', 'os conjuntos', 'o enxoval'], ['conforto para brincar', 'tamanho certo para cada idade', 'looks para datas especiais', 'tecidos para pele sensível']),
    n('Moda praia e fitness', 'clientes', ['os biquínis', 'os conjuntos fitness', 'a saída de praia', 'a nova coleção'], ['modelo certo para cada corpo', 'cuidados com peças de praia', 'looks para treinar', 'tendências de verão']),
    n('Semijoias e acessórios', 'clientes', ['os brincos', 'os colares', 'os anéis', 'os kits de presente'], ['como cuidar das semijoias', 'como combinar acessórios', 'tendências de acessórios', 'diferença entre folheado e banhado']),
    n('Calçados', 'clientes', ['os tênis', 'as sandálias', 'os sapatos sociais', 'a nova coleção'], ['como escolher o calçado confortável', 'tênis para cada ocasião', 'cuidados com couro', 'tendências da estação']),
    n('Perfumaria e cosméticos', 'clientes', ['os perfumes', 'os kits de presente', 'a skincare', 'os lançamentos'], ['como fazer o perfume durar', 'notas olfativas', 'rotina de skincare simples', 'presente certo para cada pessoa']),
    n('Presentes e personalizados', 'clientes', ['as canecas personalizadas', 'as caixas de presente', 'as lembrancinhas', 'os brindes para empresas'], ['ideias de presente criativo', 'lembrancinhas para festas', 'brindes corporativos', 'como é feita a personalização']),
    n('Floricultura', 'clientes', ['os buquês', 'os arranjos', 'as plantas', 'a entrega no mesmo dia'], ['cuidados com plantas em casa', 'significado das flores', 'presentear com flores', 'plantas para apartamento']),
    n('Pet shop', 'tutores', ['o banho e tosa', 'as rações', 'os acessórios', 'o leva e traz'], ['frequência ideal de banho', 'cuidados com o pelo', 'brinquedos para cada pet', 'pets no calor'], ['10-04', 'Dia dos Animais']),
    n('Papelaria', 'clientes', ['o material escolar', 'os cadernos personalizados', 'os planners', 'os presentes criativos'], ['organização dos estudos', 'lista de material escolar', 'planner para o ano', 'presentes para professores']),
  ]},
  { id: 'casa', nome: 'Casa e construção', nichos: [
    n('Arquitetura e interiores', 'clientes', ['o projeto de interiores', 'a consultoria de decoração', 'o projeto arquitetônico', 'o acompanhamento de obra'], ['erros comuns na decoração', 'como ampliar ambientes pequenos', 'iluminação na decoração', 'tendências para a casa'], ['12-15', 'Dia do Arquiteto']),
    n('Construtora / engenharia', 'clientes', ['a obra residencial', 'a reforma', 'o projeto estrutural', 'a regularização'], ['etapas de uma obra', 'como evitar dor de cabeça na reforma', 'materiais que valem a pena', 'planejamento de custos'], ['12-11', 'Dia do Engenheiro']),
    n('Imobiliária / corretor', 'clientes', ['os imóveis à venda', 'os imóveis para alugar', 'a avaliação de imóvel', 'o financiamento'], ['documentos para comprar um imóvel', 'financiamento passo a passo', 'como valorizar o imóvel para vender', 'tour pelos imóveis'], ['08-27', 'Dia do Corretor de Imóveis']),
    n('Móveis planejados', 'clientes', ['a cozinha planejada', 'o closet', 'o home office', 'o projeto 3D'], ['aproveitar cada centímetro', 'materiais e acabamentos', 'do projeto à montagem', 'tendências de marcenaria']),
    n('Material de construção', 'clientes', ['as tintas', 'os pisos e revestimentos', 'as ferramentas', 'a entrega na obra'], ['como calcular material', 'escolher a tinta certa', 'pisos para cada ambiente', 'dicas para pequenas reformas']),
    n('Paisagismo e jardinagem', 'clientes', ['o projeto de jardim', 'a manutenção de jardins', 'o jardim vertical', 'as plantas'], ['plantas de sol e de sombra', 'jardim em apartamento', 'cuidados por estação', 'rega na medida certa']),
    n('Limpeza e organização', 'clientes', ['a organização de armários', 'a limpeza pós-obra', 'a faxina completa', 'a organização de mudança'], ['truques de organização', 'como manter a casa em ordem', 'produtos certos para cada limpeza', 'antes e depois de ambientes']),
  ]},
  { id: 'servicos', nome: 'Serviços profissionais', nichos: [
    n('Advocacia', 'clientes', ['a consulta jurídica', 'o direito de família', 'o direito trabalhista', 'o direito previdenciário'], ['direitos que pouca gente conhece', 'documentos importantes', 'dúvidas frequentes', 'mitos jurídicos'], ['08-11', 'Dia do Advogado']),
    n('Contabilidade', 'empresários', ['a abertura de empresa', 'a contabilidade mensal', 'o imposto de renda', 'a passagem de MEI para ME'], ['prazos importantes do mês', 'erros que geram multa', 'MEI: o que pode e o que não pode', 'separar conta pessoal e da empresa'], ['09-22', 'Dia do Contador']),
    n('Consultoria / mentoria', 'clientes', ['a mentoria individual', 'a consultoria para empresas', 'o diagnóstico inicial', 'o programa em grupo'], ['erros que travam o crescimento', 'organização da rotina', 'metas que funcionam', 'casos de sucesso']),
    n('Agência de marketing', 'empresários', ['a gestão de redes sociais', 'o tráfego pago', 'a identidade visual', 'o site'], ['erros comuns no Instagram', 'como aparecer para mais pessoas', 'conteúdo que vende', 'resultados de clientes']),
    n('Corretora de seguros', 'clientes', ['o seguro auto', 'o seguro de vida', 'o seguro residencial', 'o plano de saúde'], ['o que o seguro cobre', 'como acionar o seguro', 'mitos sobre seguro de vida', 'como economizar no seguro']),
    n('Fotografia e vídeo', 'clientes', ['a cobertura de eventos', 'o ensaio fotográfico', 'o vídeo institucional', 'o pacote de conteúdo mensal'], ['como se preparar para um ensaio', 'por que contratar um profissional', 'bastidores de um evento', 'foto e vídeo que vendem'], ['08-19', 'Dia Mundial da Fotografia']),
    n('Tecnologia / sistemas', 'empresários', ['o sistema sob medida', 'o site profissional', 'a automação de processos', 'o suporte'], ['sinais de que sua empresa precisa de um sistema', 'planilha x sistema', 'como a tecnologia economiza tempo', 'casos de clientes']),
    n('Gráfica e comunicação visual', 'clientes', ['os cartões de visita', 'os banners', 'a fachada', 'os adesivos'], ['como preparar o arquivo para impressão', 'materiais e acabamentos', 'comunicação visual que atrai clientes', 'prazo de produção']),
  ]},
  { id: 'educacao', nome: 'Educação', nichos: [
    n('Escola / colégio', 'pais e alunos', ['a matrícula', 'o ensino infantil', 'o ensino fundamental', 'as atividades extras'], ['rotina de estudos', 'adaptação escolar', 'projetos da escola', 'como acompanhar o filho nos estudos'], ['10-15', 'Dia do Professor']),
    n('Curso de idiomas', 'alunos', ['o curso de inglês', 'o curso de espanhol', 'as aulas para crianças', 'as aulas online'], ['expressões do dia a dia', 'erros comuns de quem está aprendendo', 'como treinar sozinho', 'viagem e idiomas'], ['10-15', 'Dia do Professor']),
    n('Cursos profissionalizantes', 'alunos', ['os cursos da área de beleza', 'os cursos de informática', 'os cursos técnicos', 'a turma nova'], ['profissões em alta', 'como escolher um curso', 'histórias de ex-alunos', 'mercado de trabalho'], ['10-15', 'Dia do Professor']),
    n('Reforço escolar / aulas particulares', 'pais e alunos', ['o reforço escolar', 'a preparação para provas', 'o acompanhamento de tarefas', 'as aulas online'], ['técnicas de estudo', 'como ajudar nas tarefas de casa', 'organização para provas', 'dificuldades de aprendizagem'], ['10-15', 'Dia do Professor']),
    n('Escola de música', 'alunos', ['a aula de violão', 'a aula de canto', 'a aula de teclado', 'a turma infantil'], ['como começar a tocar', 'benefícios da música', 'quanto tempo para aprender', 'apresentações dos alunos'], ['11-22', 'Dia do Músico']),
    n('Autoescola', 'alunos', ['a primeira habilitação', 'a aula de baliza', 'a mudança de categoria', 'as aulas para habilitados'], ['dicas para a prova prática', 'nervosismo ao volante', 'regras que mais reprovam', 'direção defensiva']),
    n('Cursos online / infoprodutor', 'alunos', ['o curso online', 'a mentoria', 'o e-book', 'a aula gratuita'], ['resultados de alunos', 'conteúdo gratuito de valor', 'bastidores da criação do curso', 'dúvidas antes de comprar']),
  ]},
  { id: 'eventos', nome: 'Eventos e festas', nichos: [
    n('Cerimonialista / assessoria de casamento', 'noivos', ['a assessoria completa', 'o cerimonial do dia', 'o planejamento do casamento', 'a assessoria de festa de 15 anos'], ['cronograma de um casamento', 'erros comuns no planejamento', 'como escolher fornecedores', 'tendências de casamento']),
    n('Decoração de festas', 'clientes', ['a decoração de aniversário', 'a mesa posta', 'a decoração de casamento', 'o pegue e monte'], ['temas em alta', 'decoração que fica linda nas fotos', 'como montar uma mesa de doces', 'decoração com orçamento curto']),
    n('Espaço de festas / eventos', 'clientes', ['o salão de festas', 'o pacote completo', 'o espaço para casamento', 'a visita ao espaço'], ['como escolher o espaço ideal', 'capacidade e conforto', 'tour pelo espaço', 'datas disponíveis']),
    n('DJ e som para eventos', 'clientes', ['o DJ para casamento', 'o som e iluminação', 'a pista de dança', 'o pacote para formatura'], ['músicas que animam a pista', 'momentos importantes da festa', 'como montar a playlist', 'iluminação que faz diferença'], ['11-22', 'Dia do Músico']),
  ]},
  { id: 'auto', nome: 'Automotivo', nichos: [
    n('Oficina mecânica', 'clientes', ['a revisão', 'a troca de óleo', 'o alinhamento e balanceamento', 'o diagnóstico eletrônico'], ['sinais de que o carro precisa de revisão', 'cuidados antes de viajar', 'barulhos que não podem ser ignorados', 'como economizar combustível'], ['12-20', 'Dia do Mecânico']),
    n('Estética automotiva / lava-jato', 'clientes', ['a lavagem completa', 'o polimento', 'a higienização interna', 'o vitrificação de pintura'], ['como conservar a pintura', 'erros ao lavar o carro em casa', 'cuidados com o interior', 'antes e depois']),
    n('Revenda de veículos', 'clientes', ['os carros seminovos', 'o financiamento', 'a troca do seu usado', 'a vistoria'], ['o que conferir antes de comprar um usado', 'financiamento sem susto', 'como valorizar o carro na troca', 'tour pelo estoque']),
    n('Autopeças', 'clientes', ['as peças de reposição', 'os acessórios', 'as baterias', 'os pneus'], ['quando trocar a bateria', 'peça original x paralela', 'calibragem dos pneus', 'acessórios úteis']),
  ]},
  { id: 'turismo', nome: 'Turismo e hospedagem', nichos: [
    n('Hotel / pousada', 'hóspedes', ['os quartos', 'o café da manhã', 'os pacotes de feriado', 'a área de lazer'], ['o que fazer na região', 'roteiro de fim de semana', 'experiências da hospedagem', 'avaliações de hóspedes']),
    n('Agência de viagens', 'clientes', ['os pacotes nacionais', 'os pacotes internacionais', 'as excursões', 'o seguro viagem'], ['documentos para viajar', 'melhor época para cada destino', 'como economizar na viagem', 'roteiros prontos']),
  ]},
  { id: 'igreja', nome: 'Igreja e causas', nichos: [
    n('Igreja / ministério', 'membros e visitantes', ['o culto de domingo', 'a célula', 'o ministério de louvor', 'o evento especial'], ['mensagem da semana', 'testemunhos', 'agenda da igreja', 'bastidores dos ministérios']),
    n('ONG / projeto social', 'apoiadores', ['o projeto social', 'a campanha de doação', 'o voluntariado', 'o evento beneficente'], ['impacto do projeto', 'como ajudar', 'histórias de quem foi ajudado', 'prestação de contas']),
  ]},
  { id: 'pessoal', nome: 'Marca pessoal e outros', nichos: [
    n('Influenciador / marca pessoal', 'seguidores', ['a rotina', 'as parcerias', 'as dicas', 'o lançamento'], ['bastidores da rotina', 'opinião sobre o assunto do momento', 'perguntas dos seguidores', 'histórias pessoais']),
    n('Músico / banda', 'fãs e contratantes', ['o show', 'o lançamento', 'o repertório para eventos', 'o ensaio'], ['bastidores dos ensaios', 'história das músicas', 'agenda de shows', 'covers pedidos pelo público'], ['11-22', 'Dia do Músico']),
    n('Artesão / ateliê', 'clientes', ['as peças artesanais', 'as encomendas', 'o curso de artesanato', 'os kits de presente'], ['processo de criação', 'materiais usados', 'peças sob encomenda', 'cuidados com as peças']),
    n('Empreendedor (geral)', 'clientes', ['o produto principal', 'o serviço mais procurado', 'o atendimento', 'a novidade do mês'], ['dúvidas mais comuns dos clientes', 'como escolher o produto certo', 'história do negócio', 'diferenciais da empresa'], ['10-05', 'Dia do Empreendedor']),
  ]},
];

export const NICHOS = GRUPOS.flatMap(g => g.nichos.map(x => ({ ...x, grupo: g.id })));

export function acharNicho(nome) {
  const a = NICHOS.find(x => x.nome === nome);
  if (a) return a;
  // nicho digitado à mão: usa um modelo genérico
  return n(nome || 'Negócio local', 'clientes',
    ['o serviço principal', 'o produto mais procurado', 'o atendimento', 'a novidade do mês'],
    ['dúvidas mais comuns dos clientes', 'como escolher a opção certa', 'história do negócio', 'diferenciais da empresa']);
}

// ---------- DATAS COMEMORATIVAS ----------
// g: grupos para quem a data faz sentido ('todos' = qualquer nicho); p: peso (3 = data forte, 0 = só aviso, não ocupa um conteúdo)
const D = (md, nome, g, p, ideia) => ({ md, nome, g, p, ideia });
const FIXAS = [
  D('01-01', 'Ano Novo', 'todos', 3, 'Mensagem de boas-vindas ao ano novo com uma retrospectiva rápida do último ano e o que vem por aí.'),
  D('01-20', 'Dia do Farmacêutico', 'saude', 1),
  D('01-08', 'Dia do Fotógrafo', 'servicos', 1),
  D('02-01', 'Dia do Publicitário', 'servicos', 1),
  D('03-08', 'Dia Internacional da Mulher', 'todos', 3, 'Homenagem às mulheres: clientes, equipe ou histórias reais. Evite clichês, mostre pessoas de verdade.'),
  D('03-15', 'Dia do Consumidor', 'todos', 2, 'Condição especial do Dia do Consumidor ou um agradecimento aos clientes mostrando {servico}.'),
  D('03-22', 'Dia Mundial da Água', 'casa auto saude', 1),
  D('04-01', 'Dia da Mentira', 'todos', 1, 'Vídeo leve de "mentiras que {publico} contam" sobre {tema}, com a verdade no final.'),
  D('04-07', 'Dia Mundial da Saúde', 'saude fitness alimentacao', 2),
  D('04-21', 'Tiradentes (feriado)', 'todos', 0, 'Aviso de horário de funcionamento no feriado e um conteúdo leve para quem está de folga.'),
  D('04-23', 'Dia Mundial do Livro', 'educacao', 1),
  D('05-01', 'Dia do Trabalhador', 'todos', 2, 'Homenagem a quem faz o negócio acontecer: apresente a equipe e os bastidores do trabalho.'),
  D('05-12', 'Dia do Enfermeiro', 'saude', 1),
  D('05-25', 'Dia do Orgulho Nerd', 'pessoal educacao servicos', 1),
  D('05-28', 'Dia do Hambúrguer', 'alimentacao', 1),
  D('06-05', 'Dia Mundial do Meio Ambiente', 'todos', 1, 'Mostre uma atitude sustentável do negócio (embalagem, descarte, economia) e convide o público a participar.'),
  D('06-12', 'Dia dos Namorados', 'todos', 3, 'Campanha de Dia dos Namorados: sugestão de presente ou experiência a dois com {servico}.'),
  D('06-24', 'São João / Festa Junina', 'todos', 2, 'Conteúdo no clima junino: decoração, trend ou condição especial "arraiá" envolvendo {servico}.'),
  D('07-07', 'Dia Mundial do Chocolate', 'alimentacao', 1),
  D('07-08', 'Dia do Padeiro', 'alimentacao', 1),
  D('07-10', 'Dia da Pizza', 'alimentacao', 1),
  D('07-13', 'Dia Mundial do Rock', 'pessoal alimentacao', 1),
  D('07-20', 'Dia do Amigo', 'todos', 2, 'Convide o público a marcar um amigo, ou uma condição especial para ir em dupla com {servico}.'),
  D('07-26', 'Dia dos Avós', 'todos', 2, 'Homenagem aos avós com histórias reais de clientes ou da própria família.'),
  D('08-11', 'Dia do Estudante', 'educacao', 2),
  D('08-19', 'Dia Mundial da Fotografia', 'servicos pessoal', 1),
  D('08-22', 'Dia do Folclore', 'educacao', 1),
  D('08-29', 'Dia do Gamer', 'pessoal', 1),
  D('09-07', 'Independência do Brasil', 'todos', 0, 'Aviso de funcionamento no feriado e um conteúdo leve sobre orgulho de ser um negócio local.'),
  D('09-09', 'Dia da Beleza', 'beleza', 2),
  D('09-15', 'Dia do Cliente', 'todos', 3, 'Agradecimento aos clientes: depoimentos, surpresa ou condição especial do Dia do Cliente.'),
  D('09-21', 'Dia da Árvore', 'casa', 1),
  D('09-22', 'Início da primavera', 'todos', 1, 'Novidades da estação: o que muda em {tema} na primavera.'),
  D('10-01', 'Dia do Idoso', 'saude fitness', 1),
  D('10-04', 'Dia dos Animais', 'moda saude', 1),
  D('10-05', 'Dia do Empreendedor', 'servicos pessoal', 1),
  D('10-10', 'Dia Mundial da Saúde Mental', 'saude fitness', 2),
  D('10-12', 'Dia das Crianças', 'todos', 3, 'Conteúdo de Dia das Crianças: brincadeira, sorteio ou condição especial para os pequenos envolvendo {servico}.'),
  D('10-15', 'Dia do Professor', 'educacao', 2),
  D('10-20', 'Dia do Chef de Cozinha', 'alimentacao', 1),
  D('10-31', 'Halloween / Dia do Saci', 'todos', 1, 'Trend ou fantasia temática da equipe, em tom divertido, ligada a {servico}.'),
  D('11-02', 'Finados (feriado)', 'todos', 0, 'Aviso de horário de funcionamento no feriado.'),
  D('11-15', 'Proclamação da República (feriado)', 'todos', 0, 'Aviso de horário de funcionamento no feriado.'),
  D('11-20', 'Dia da Consciência Negra', 'todos', 2, 'Conteúdo respeitoso valorizando histórias e referências negras ligadas ao seu segmento.'),
  D('11-22', 'Dia do Músico', 'pessoal educacao eventos', 1),
  D('12-08', 'Dia da Família', 'todos', 1, 'Mostre famílias de clientes (com autorização) ou a família por trás do negócio.'),
  D('12-24', 'Véspera de Natal', 'todos', 2, 'Aviso de funcionamento nas festas e uma mensagem curta de boas festas.'),
  D('12-25', 'Natal', 'todos', 3, 'Mensagem de Natal com a equipe, bastidores do fim de ano e agradecimento aos clientes.'),
  D('12-31', 'Réveillon', 'todos', 2, 'Retrospectiva do ano em vídeo: melhores momentos, clientes e números do negócio.'),
];
// campanhas de conscientização (valem para o mês todo)
const CAMPANHAS = {
  1: ['Janeiro Branco', 'saúde mental', 'saude fitness'],
  4: ['Abril Azul', 'conscientização sobre o autismo', 'saude educacao'],
  5: ['Maio Amarelo', 'segurança no trânsito', 'auto'],
  6: ['Junho Vermelho', 'doação de sangue', 'saude'],
  8: ['Agosto Dourado', 'incentivo à amamentação', 'saude'],
  9: ['Setembro Amarelo', 'valorização da vida e saúde emocional', 'saude fitness'],
  10: ['Outubro Rosa', 'prevenção do câncer de mama', 'todos'],
  11: ['Novembro Azul', 'saúde do homem', 'todos'],
};

function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}
const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function nesimoDomingo(ano, mes0, n) { // n-ésimo domingo do mês
  const d = new Date(ano, mes0, 1); const primeiro = (7 - d.getDay()) % 7;
  return new Date(ano, mes0, 1 + primeiro + 7 * (n - 1));
}
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = (s) => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, m - 1, d); };

function datasMoveis(ano) {
  const p = pascoa(ano);
  const quintaNov = (() => { const d = new Date(ano, 10, 1); return new Date(ano, 10, 1 + ((4 - d.getDay() + 7) % 7) + 21); })();
  return [
    { d: somaDias(p, -47), ...D('', 'Carnaval', 'todos', 3, 'Conteúdo no clima de Carnaval: trend, aviso de funcionamento e uma condição especial ligada a {servico}.') },
    { d: somaDias(p, -2), ...D('', 'Sexta-feira Santa (feriado)', 'todos', 0, 'Aviso de funcionamento no feriado.') },
    { d: p, ...D('', 'Páscoa', 'todos', 3, 'Post de Páscoa: mensagem da data, presente ou condição especial envolvendo {servico}.') },
    { d: nesimoDomingo(ano, 4, 2), ...D('', 'Dia das Mães', 'todos', 3, 'Homenagem às mães com histórias reais de clientes e sugestão de presente com {servico}.') },
    { d: somaDias(p, 60), ...D('', 'Corpus Christi (feriado)', 'todos', 0, 'Aviso de funcionamento no feriado.') },
    { d: nesimoDomingo(ano, 7, 2), ...D('', 'Dia dos Pais', 'todos', 3, 'Homenagem aos pais com histórias reais e sugestão de presente com {servico}.') },
    { d: somaDias(quintaNov, 1), ...D('', 'Black Friday', 'todos', 3, 'Anúncio da condição de Black Friday para {servico}: o que entra, até quando e como garantir.') },
    { d: nesimoDomingo(ano, 11, 2), ...D('', 'Dia da Bíblia', 'igreja', 2) },
  ];
}

// Datas do mês (ano, mês 1-12) que fazem sentido para o nicho
export function datasDoMes(ano, mes, nichoNome) {
  const nicho = acharNicho(nichoNome);
  const grupo = nicho.grupo || '';
  const serve = (g) => g === 'todos' || String(g).split(' ').includes(grupo);
  const lista = [];
  for (const x of FIXAS) {
    const [m, d] = x.md.split('-').map(Number);
    if (m === mes && serve(x.g)) lista.push({ data: iso(new Date(ano, m - 1, d)), nome: x.nome, peso: x.p, ideia: x.ideia });
  }
  for (const x of datasMoveis(ano)) {
    if (x.d.getMonth() + 1 === mes && serve(x.g)) lista.push({ data: iso(x.d), nome: x.nome, peso: x.p, ideia: x.ideia });
  }
  if (nicho.dia) {
    const [m, d] = nicho.dia[0].split('-').map(Number);
    if (m === mes && !lista.some(l => l.nome === nicho.dia[1])) lista.push({ data: iso(new Date(ano, m - 1, d)), nome: nicho.dia[1], peso: 3, ideia: null });
    else { const l = lista.find(l => l.nome === nicho.dia[1]); if (l) l.peso = 3; }
  }
  // Volta às aulas
  if ((mes === 1 || mes === 2) && ['educacao', 'moda'].includes(grupo)) lista.push({ data: iso(new Date(ano, mes === 1 ? 0 : 1, mes === 1 ? 26 : 2)), nome: 'Volta às aulas', peso: 2, ideia: 'Conteúdo de volta às aulas: preparação, organização e o que {publico} precisam saber.' });
  lista.sort((a, b) => a.data.localeCompare(b.data));
  const c = CAMPANHAS[mes];
  const campanha = c && serve(c[2]) ? { nome: c[0], tema: c[1] } : null;
  return { datas: lista, campanha };
}

// ---------- DIAS DE POSTAGEM ----------
// dias da semana (0 = domingo) por quantidade de conteúdos na semana
const PADRAO_DIAS = { 1: [3], 2: [2, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
export const NOME_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const NOME_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Monta os dias do mês e encaixa as datas comemorativas mais importantes
export function montarDias(ano, mes, porSemana, nichoNome) {
  const qtd = Math.max(1, Math.min(7, Number(porSemana) || 3));
  const dias = PADRAO_DIAS[qtd];
  const ult = new Date(ano, mes, 0).getDate();
  let slots = [];
  for (let d = 1; d <= ult; d++) {
    const dt = new Date(ano, mes - 1, d);
    if (dias.includes(dt.getDay())) slots.push({ data: iso(dt), especial: null });
  }
  const { datas, campanha } = datasDoMes(ano, mes, nichoNome);
  // no máximo ~1 data especial a cada 3 conteúdos, priorizando as mais fortes
  const limite = Math.max(1, Math.round(slots.length / 4));
  const escolhidas = datas.filter(d => d.peso > 0).sort((a, b) => b.peso - a.peso || a.data.localeCompare(b.data)).slice(0, limite);
  for (const e of escolhidas) {
    const alvo = deIso(e.data).getTime();
    let melhor = null, dist = 1e15;
    for (const s of slots) {
      if (s.especial) continue;
      const dd = Math.abs(deIso(s.data).getTime() - alvo);
      if (dd < dist) { dist = dd; melhor = s; }
    }
    if (!melhor) continue;
    if (dist > 3 * 864e5) { slots.push({ data: e.data, especial: e }); continue; } // longe de tudo: cria um dia extra
    melhor.data = e.data; melhor.especial = e;
  }
  // campanha do mês (Outubro Rosa, Novembro Azul...) entra em um conteúdo da 1ª quinzena
  if (campanha && slots.length >= 6) {
    const livre = slots.find(s => !s.especial && deIso(s.data).getDate() >= 3);
    if (livre) livre.especial = { data: livre.data, nome: campanha.nome, peso: 1,
      ideia: `Conteúdo de ${campanha.nome} (${campanha.tema}): uma informação útil para {publico} e o laço da campanha na arte ou no vídeo.` };
  }
  slots.sort((a, b) => a.data.localeCompare(b.data));
  // tira dias repetidos (duas datas no mesmo dia)
  slots = slots.filter((s, i) => i === 0 || s.data !== slots[i - 1].data || s.especial);
  return { slots, datas, campanha };
}

// ---------- GERADOR SEM IA ----------
const MODELOS = {
  'Educativo': [
    ['Reels', '3 erros comuns sobre {tema}', 'Fale para a câmera os 3 erros mais comuns sobre {tema} e como evitar cada um. Um corte por erro e o número escrito na tela.', 'Plano médio olhando para a câmera, luz de janela de frente. Até 40 segundos.'],
    ['Carrossel', 'Guia rápido: {tema}', 'De 5 a 7 cards com dicas curtas sobre {tema}. Capa com uma pergunta forte e o último card convidando para salvar o post.', 'Fotografe o ambiente e os detalhes do trabalho para usar como fundo dos cards.'],
    ['Reels', 'Mito ou verdade: {tema}', 'Mostre uma frase na tela e responda "mito" ou "verdade" explicando em poucos segundos. 3 ou 4 frases sobre {tema}.', 'Grave cada resposta separada; o gesto de "mito" ou "verdade" ajuda na edição.'],
    ['Reels', 'Pergunta que todo mundo faz sobre {servico}', 'Pegue a dúvida mais frequente sobre {servico} e responda de forma direta em até 30 segundos.', 'Comece já com a pergunta escrita na tela nos 2 primeiros segundos.'],
  ],
  'Bastidores': [
    ['Reels', 'Bastidores: a preparação para {servico}', 'Mostre a preparação, os materiais e o cuidado antes de começar {servico}. Cortes rápidos com som ambiente.', 'Takes curtos de 2 a 3 segundos, close nos detalhes e nas mãos trabalhando.'],
    ['Stories', 'Um dia de trabalho por aqui', 'Sequência de stories do começo ao fim do dia: chegada, atendimentos, pausa e fechamento, com enquete no meio.', 'Grave na vertical ao longo do dia; 6 a 10 stories curtos.'],
    ['Reels', '{servico} do início ao fim', 'Mostre o processo completo de {servico} em ritmo acelerado, terminando no resultado.', 'Celular no tripé em um ângulo fixo para o time-lapse, e alguns closes à mão.'],
  ],
  'Prova social': [
    ['Reels', 'Antes e depois: {servico}', 'Mostre o antes, uma transição criativa e o resultado de {servico}. Legenda contando o que foi feito.', 'Mesmo ângulo e mesma luz no antes e no depois. Peça autorização do cliente.'],
    ['Reels', 'Depoimento de cliente', 'Um cliente conta em 30 segundos como foi a experiência com {servico} e o que mais gostou.', 'Cliente sentado, de lado para a câmera, conversando com você (não com a lente). Microfone de lapela se tiver.'],
    ['Stories', 'Mensagens de clientes', 'Reposte avaliações e mensagens de clientes satisfeitos, com um agradecimento seu em vídeo no final.', 'Junte os prints da semana e grave um vídeo curto agradecendo.'],
  ],
  'Serviço': [
    ['Reels', 'Conheça {servico}', 'Apresente {servico}: para quem é, como funciona e o principal benefício. Termine chamando para o WhatsApp.', 'Abra com o resultado mais bonito e depois explique. Até 45 segundos.'],
    ['Carrossel', 'Tudo o que fazemos em um só post', 'Carrossel com {servicos}: uma foto caprichada e uma frase de benefício para cada um.', 'Uma foto vertical bem iluminada de cada serviço ou produto.'],
  ],
  'Conexão': [
    ['Reels', 'Quem está por trás de tudo isso', 'Apresente o dono e a equipe: como começou, por que escolheu essa área e o que mais gosta no trabalho.', 'Conversa natural, com imagens de apoio do dia a dia entre as falas.'],
    ['Stories', 'Caixinha de perguntas: {tema}', 'Abra uma caixinha "O que você quer saber sobre {tema}?" e responda em vídeo nos dias seguintes.', 'Responda olhando para a câmera, um story por pergunta.'],
  ],
  'Entretenimento': [
    ['Reels', 'Trend do momento adaptada', 'Escolha um áudio em alta e adapte para a rotina de quem trabalha com {servico}. Leve e divertido.', 'Veja os áudios em alta no próprio Instagram na semana da gravação.'],
    ['Reels', 'POV: {publico} chegando para {servico}', 'Vídeo em primeira pessoa mostrando a experiência de quem chega para {servico}, do começo ao fim.', 'Câmera na altura dos olhos, como se fosse o cliente.'],
  ],
  'Venda': [
    ['Reels', 'Chamada da semana: {servico}', 'Destaque {servico} com uma condição especial ou agenda aberta. Mostre o resultado e termine com "chama no WhatsApp".', 'Resultado nos 3 primeiros segundos, texto grande com a oferta.'],
    ['Stories', 'Agenda da semana', 'Mostre os horários disponíveis e use a figurinha de link para o WhatsApp.', 'Arte simples com os horários + vídeo curto seu convidando.'],
  ],
};
const ORDEM_PILARES = ['Educativo', 'Bastidores', 'Prova social', 'Serviço', 'Conexão', 'Educativo', 'Entretenimento', 'Venda'];
export const FORMATOS = ['Reels', 'Carrossel', 'Stories', 'Foto', 'Vídeo longo'];
export const PILARES = Object.keys(MODELOS).concat(['Data especial']);

const sortear = (a) => a[Math.floor(Math.random() * a.length)];
function embaralhar(lista) { const a = lista.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function rodizio(lista) { let fila = []; return () => { if (!fila.length) fila = embaralhar(lista); return fila.pop(); }; }
function preencher(txt, v) {
  return String(txt || '').replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '')
    .replace(/\bde (o|a|os|as)\b/g, 'd$1').replace(/\bem (o|a|os|as)\b/g, (_, a) => 'n' + a).replace(/\bpara (o|a) /g, 'para $1 ')
    .replace(/^\s*([a-zà-ú])/, (_, c) => c.toUpperCase());
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'i' + Math.random().toString(16).slice(2));

function listaServicos(s) { return s.length > 1 ? s.slice(0, -1).join(', ') + ' e ' + s[s.length - 1] : s[0]; }

// Uma ideia para um dia (usada também no botão "trocar ideia")
export function ideiaPara(slot, nichoNome, pilarFixo) {
  const nicho = acharNicho(nichoNome);
  const v = { publico: nicho.publico, servico: sortear(nicho.servicos), tema: sortear(nicho.temas), servicos: listaServicos(nicho.servicos), nicho: nicho.nome };
  if (slot.especial && !pilarFixo) {
    const e = slot.especial;
    const variantes = [
      [sortear(['Reels', 'Carrossel']), e.nome, e.ideia || `Post especial de ${e.nome}: homenagem a quem faz parte do seu dia a dia e uma ligação com {servico}.`],
      ['Reels', `${e.nome}: bastidores da preparação`, `Mostre a equipe se preparando para ${e.nome}: decoração, novidades e um convite para o público aproveitar {servico}.`],
      ['Stories', `${e.nome} com o público`, `Sequência de stories sobre ${e.nome} com enquete e caixinha de perguntas, ligando a data a {tema}.`],
      ['Carrossel', `${e.nome}: dicas para a data`, `Carrossel com dicas de {tema} pensadas para ${e.nome}, terminando com um convite para {servico}.`],
    ];
    const [formato, titulo, ideia] = e.ideia && !slot.variar ? variantes[0] : sortear(slot.variar ? variantes.slice(1) : variantes);
    return { id: uid(), data: slot.data, formato, pilar: 'Data especial', especial: e.nome,
      titulo, ideia: preencher(ideia, v), gravar: 'Grave com alguns dias de antecedência para postar no dia certo.' };
  }
  const pilar = pilarFixo || sortear(ORDEM_PILARES);
  const [formato, titulo, ideia, gravar] = sortear(MODELOS[pilar]);
  return { id: uid(), data: slot.data, formato, pilar, especial: null, titulo: preencher(titulo, v), ideia: preencher(ideia, v), gravar };
}

// Gera o mês inteiro sem IA
export function gerarMesLocal(slots, nichoNome) {
  const nicho = acharNicho(nichoNome);
  const proxServ = rodizio(nicho.servicos), proxTema = rodizio(nicho.temas);
  const usados = new Set();
  let k = Math.floor(Math.random() * ORDEM_PILARES.length);
  return slots.map((s) => {
    if (s.especial) return ideiaPara(s, nichoNome);
    const pilar = ORDEM_PILARES[k++ % ORDEM_PILARES.length];
    const opcoes = MODELOS[pilar].filter(m => !usados.has(m[1]));
    const m = sortear(opcoes.length ? opcoes : MODELOS[pilar]); usados.add(m[1]);
    const v = { publico: nicho.publico, servico: proxServ(), tema: proxTema(), servicos: listaServicos(nicho.servicos) };
    return { id: uid(), data: s.data, formato: m[0], pilar, especial: null, titulo: preencher(m[1], v), ideia: preencher(m[2], v), gravar: m[3] };
  });
}

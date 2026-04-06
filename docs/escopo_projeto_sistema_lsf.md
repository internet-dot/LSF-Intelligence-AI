# 📐 Sistema Inteligente LSF -- Escopo Técnico Completo

**Versão:** 1.0\
**Data:** 12/02/2026\
**Responsável Técnico:** Sistema Inteligente LSF

---

# 1. VISÃO GERAL DO PROJETO

Este projeto consiste na criação de um **sistema inteligente
automatizado** para:

- Geração de plantas 2D preliminares
- Extração automática de quantitativos via IA (Gemini Vision)
- Geração de mapa de quantidades técnico
- Criação automática de orçamento detalhado por categoria
- Gestão dinâmica de materiais com base de dados atualizável
- Integração com WhatsApp para atendimento automático

O sistema opera com arquitetura baseada em:

- Agente principal (ChatGPT-5 / Claude alternável)
- Subworkflows especializados
- Banco de dados PostgreSQL
- Integração Gemini Vision para análise de imagem
- Atualização automática de preços via api firecrawl scraping

---

# 2. ARQUITETURA DO SISTEMA

## 2.1 Agente Principal

Funções: - Qualificação do lead - Coleta de requisitos - Chamada de
tools - Tomada de decisão - Recomendações técnicas personalizadas

Capacidade prevista: - Até 20 ferramentas ativas simultaneamente

---

# 3. WORKFLOW -- GERAÇÃO DE PLANTA 2D

## Etapas

1.  Recebe pedido do lead
2.  Gera planta 2D preliminar
3.  Aplica regras técnicas:
    - 1 janela por ambiente (open-space → 2)
    - Portão garagem mínimo 3m (1 carro) ou 5--6m (2 carros)
    - WC: apenas sanita, lavatório e base de duche
    - Suíte identificada corretamente
    - Sem bidê
4.  Salva no banco de dados
5.  Envia imagem + link Google Drive ao cliente

---

# 4. EXTRAÇÃO DE QUANTITATIVOS (MAPA DE QUANTIDADE)

Após aprovação da planta:

## Dados extraídos automaticamente:

- Área total construída
- Perímetro paredes exteriores
- Perímetro paredes interiores
- Quantidade e dimensões de janelas
- Quantidade de portas interiores
- Portas exteriores / garagem
- Número de WCs
- Louças sanitárias
- Bases de duche
- Pé-direito estimado

## Regras padrão adotadas:

- Pé-direito recomendado: 2,80m limpo
- Altura parede exterior: 3,00m
- Platibanda: 0,60--0,70m
- Janelas com modulação 60cm
- Porta interior padrão: 0,80m

---

# 5. MAPA DE QUANTIDADES -- ESTRUTURA POR CATEGORIA

## 5.1 Paredes Exteriores

- Estrutura LSF
- OSB ou MGO
- Barreira de vapor
- EPS / XPS
- Capoto
- Pintura exterior

## 5.2 Paredes Interiores

- Estrutura LSF leve
- Lã mineral 60mm
- Placa pladur simples/dupla/tripla
- Placa hidrófuga / antichama / Habito

## 5.3 Cobertura

- Painel sandwich 50/60/80mm
- Painel Isotec
- Termoacoustic
- Subestrutura metálica

## 5.4 Fundação

- Escavação
- Cofragem
- Ferro
- Betão C25/30
- Impermeabilização

## 5.5 Acabamentos

- Piso vinílico / cerâmico / porcelânico
- Rodapés
- Pintura interior
- Louças sanitárias
- Torneiras
- Armários cozinha
- Roupeiros

---

# 6. SISTEMA DE NÍVEL DE ACABAMENTO

## Gama Base

- OSB
- EPS normal
- Pladur simples
- Painel sandwich 50mm

## Gama Média

- Dupla placagem
- EPS grafite
- Painel 60mm

## Gama Premium

- MGO
- Habito
- Termochip
- Painel 80mm
- Isolamento reforçado

---

# 7. BANCO DE DADOS DE MATERIAIS

Tabela principal: `materiais_catalogo`

Campos: - id - sistema - código - descrição técnica - unidade - preço
unitário - fornecedor - tags

Atualização: - Scraping mensal automático - Atualização de preços -
Aplicação de margem 35--40%

---

# 8. GERAÇÃO DE ORÇAMENTO

Fluxo:

1.  Extrai quantitativos
2.  Seleciona materiais conforme nível escolhido
3.  Calcula quantidades x preço unitário
4.  Aplica margem
5.  Gera planilha orçamentária
6.  Envia PDF / Excel ao cliente

---

# 9. SISTEMA INDUSTRIAL (ARMAZÉNS / NAVES)

Categorias adicionais:

- Painéis térmicos lisos
- Fachadas metálicas
- MultiPainel
- Isotec Roof
- Estrutura metálica pesada

Aplicável para: - Armazéns - Naves industriais - Anexos - Pavilhões
térmicos

---

# 10. DIFERENCIAL DO SISTEMA

✔ Planta → Quantidade → Orçamento automático\
✔ IA especializada em LSF\
✔ Recomendação por zona climática\
✔ Banco de dados técnico\
✔ Atualização automática de preços\
✔ Atendimento WhatsApp integrado

---

# 11. PRÓXIMA ETAPA

- Implementação do subworkflow "Mapa de Quantidade"
- Integração Gemini Vision
- Teste piloto com planta aprovada
- Validação de orçamento técnico completo

---

**Documento gerado automaticamente pelo Sistema Inteligente LSF**

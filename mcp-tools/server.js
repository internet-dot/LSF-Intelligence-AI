const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");
const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, '.env') });

// Import existing logic
const mapaQuantidades = require("../mapa_quantidades.js");

// Database configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Load prompts
const promptsDir = path.join(__dirname, "../prompts");
let imageGenTemplate = {};
try {
  const templatePath = path.join(promptsDir, "image_gen_template.json");
  if (fs.existsSync(templatePath)) {
    imageGenTemplate = JSON.parse(fs.readFileSync(templatePath, "utf8"));
  }
} catch (error) {
  console.error("Error loading image generation template:", error);
}

const server = new Server(
  {
    name: "lsf-intelligence-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define Tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "consultar_terrenos_hunter",
        description:
          "Busca terrenos disponíveis no banco de dados capturados pelo scraper Idealista. Use quando o cliente perguntar sobre terrenos disponíveis.",
        inputSchema: {
          type: "object",
          properties: {
            regiao: {
              type: "string",
              description: "Região/distrito para buscar (ex: 'Braga', 'Porto', 'Lisboa')",
            },
            max_preco: {
              type: "number",
              description: "Preço máximo do terreno em euros",
            },
            area_minima: {
              type: "number",
              description: "Área mínima em m² (opcional)",
            },
          },
          required: ["regiao"],
        },
      },
      {
        name: "calcular_orcamento_lsf",
        description:
          "Gera MAPA DE QUANTIDADES DETALHADO por serviços separados. Calcula cada item: fundações, estrutura, etc.",
        inputSchema: {
          type: "object",
          properties: {
            area_bruta: { type: "number", description: "Área bruta total em m²" },
            area_util: { type: "number", description: "Área útil interior em m²" },
            pisos: { type: "integer", description: "Número de pisos (1 ou 2)" },
            quartos: { type: "integer", description: "Número de quartos" },
            wcs: { type: "integer", description: "Número de casas de banho" },
            formato: {
              type: "string",
              enum: ["rectangular", "L-shaped", "U-shaped", "irregular"],
              description: "Formato/layout da casa",
            },
            acabamento: {
              type: "string",
              enum: ["basico", "medio", "premium"],
              description: "Nível de acabamento",
            },
            extras: {
              type: "array",
              items: { type: "string" },
              description: "Extras: piscina, garagem, paineis_solares, piso_radiante, ac",
            },
          },
          required: ["area_bruta", "quartos", "wcs"],
        },
      },
      {
        name: "gerar_planta_2d_sketch",
        description:
          "Gera um prompt detalhado para criar um esboço visual arquitetónico (blueprint) da planta.",
        inputSchema: {
          type: "object",
          properties: {
            tipologia: { type: "string", description: "Tipologia da casa (T1, T2, etc)" },
            formato: { type: "string", description: "Formato/layout da casa" },
            area_m2: { type: "number", description: "Área em metros quadrados" },
            pisos: { type: "integer", description: "Número de pisos" },
            extras: {
              type: "array",
              items: { type: "string" },
              description: "Extras como piscina, garagem",
            },
          },
          required: ["tipologia", "area_m2"],
        },
      },
      {
        name: "verificar_status_pagamento",
        description:
          "Verifica se o lead pagou a taxa de viabilidade técnica.",
        inputSchema: {
          type: "object",
          properties: {
            lead_id: { type: "string", description: "ID do lead no sistema" },
            whatsapp: { type: "string", description: "Número WhatsApp do lead" },
          },
          required: [],
        },
      },
      {
        "name": "consultar_precos_fiirecrawl",
        "description": "Pesquisa preços de materiais de construção na web usando Firecrawl. Útil para atualizar o banco de dados de materiais.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "query": {
              "type": "string",
              "description": "Nome do material para pesquisar (ex: 'Placa OSB 12mm Leroy Merlin')",
            },
            "url": {
              "type": "string",
              "description": "URL específica para fazer scrape (opcional)",
            },
          },
          "required": ["query"],
        },
      },
    ],
  };
});

// Handle Tool Calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "consultar_terrenos_hunter": {
        const { regiao, max_preco, area_minima } = args;
        let query = `
          SELECT id, localizacao, preco, area_m2, link_idealista 
          FROM terrenos 
          WHERE (localizacao ILIKE $1 OR regiao ILIKE $1)
        `;
        const values = [`%${regiao}%`];
        let paramIndex = 2;

        if (max_preco) {
          query += ` AND preco <= $${paramIndex}`;
          values.push(max_preco);
          paramIndex++;
        }

        if (area_minima) {
          query += ` AND area_m2 >= $${paramIndex}`;
          values.push(area_minima);
          paramIndex++;
        }

        query += ` ORDER BY preco ASC LIMIT 5`;

        const result = await pool.query(query, values);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result.rows, null, 2),
            },
          ],
        };
      }

      case "calcular_orcamento_lsf": {
        const orcamento = mapaQuantidades.gerarOrcamentoDetalhado(args);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(orcamento.resumo, null, 2),
            },
          ],
        };
      }

      case "gerar_planta_2d_sketch": {
        const { tipologia, formato, area_m2, pisos, extras } = args;
        let template = imageGenTemplate.template_dinamico || "";
        
        let extras_lista = "None";
        if (extras && extras.length > 0) {
            extras_lista = extras.join(", ");
        }

        const prompt = template
          .replace("{{tipologia}}", tipologia || "T3")
          .replace("{{formato}}", formato || "rectangular")
          .replace("{{area_m2}}", area_m2 || 150)
          .replace("{{pisos}}", pisos || 1)
          .replace("{{extras_lista}}", extras_lista);

        return {
          content: [
            {
              type: "text",
              text: prompt,
            },
          ],
        };
      }

      case "verificar_status_pagamento": {
        const { lead_id, whatsapp } = args;
        if (!lead_id && !whatsapp) {
          throw new Error("Deve fornecer lead_id ou whatsapp");
        }

        let query = `SELECT id, nome, status_pagamento_viabilidade FROM leads WHERE `;
        const values = [];
        
        if (lead_id) {
            query += `id = $1`;
            values.push(lead_id);
        } else {
            query += `whatsapp = $1`;
            values.push(whatsapp);
        }

        const result = await pool.query(query, values);
        return {
          content: [
            {
              type: "text",
              text: result.rows.length > 0 ? JSON.stringify(result.rows[0]) : "Lead não encontrado",
            },
          ],
        };
      }


      case "consultar_precos_fiirecrawl": {
        const { query, url } = args;
        const apiKey = process.env.FIRECRAWL_API_KEY;
        
        if (!apiKey || apiKey.includes('ReplaceMe')) {
            throw new Error("FIRECRAWL_API_KEY não configurada no .env");
        }

        // Se URL não fornecida, usa pesquisa (nota: Firecrawl 'scrape' precisa de URL exata, 
        // para pesquisa seria 'crawl' ou 'search' endpoint se disponível, mas aqui assumimos scrape direto de URL 
        // ou usamos um hack de pesquisa Google se a API suportar navegar).
        // A API v0 do Firecrawl é para scrape de URL. Se o usuário passar apenas query,
        // idealmente deveríamos ter um passo de busca antes (ex: Google Search API).
        // Como fallback simples, vamos assumir que o usuário deve passar a URL ou que a query é uma URL.
        
        let targetUrl = url;
        if (!targetUrl && query.startsWith('http')) {
            targetUrl = query;
        } else if (!targetUrl) {
             return {
                content: [{ type: "text", text: "Erro: Para usar o Firecrawl scrape, forneça uma URL válida." }]
             };
        }

        // Usando fetch nativo do Node 18+
        const response = await fetch("https://api.firecrawl.dev/v0/scrape", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            url: targetUrl,
            pageOptions: {
              onlyMainContent: true
            }
          })
        });

        if (!response.ok) {
           const errText = await response.text();
           throw new Error(`Firecrawl API Error: ${response.status} - ${errText}`);
        }

        const data = await response.json();
        const markdown = data.data ? data.data.markdown : JSON.stringify(data);

        return {
          content: [
            {
              type: "text",
              text: `--- SCRAPED DATA FROM ${targetUrl} ---\n\n${markdown}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Tool unknown: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start Server
const transport = new StdioServerTransport();
server.connect(transport);

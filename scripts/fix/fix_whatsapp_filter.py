"""
Fix: Add IF filter node to Qualificador WhatsApp workflow
to filter out non-text messages (images, status updates, etc.)
that cause "text parameter is empty" errors.
"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from n8n_api import get_workflow, update_workflow

WORKFLOW_ID = "GcLmgtWBpqtApjR7"

# Get current workflow
wf = get_workflow(WORKFLOW_ID)
nodes = wf["nodes"]
connections = wf["connections"]

print(f"Workflow: {wf['name']}")
print(f"Nodes actuais: {len(nodes)}")

# Check if filter already exists
if any(n["name"] == "Filtrar Mensagens Texto" for n in nodes):
    print("Filtro ja existe! A sair.")
    exit()

# Get positions
webhook_node = None
agent_node = None
for n in nodes:
    if n["name"] == "Webhook WhatsApp":
        webhook_node = n
    elif n["name"] == "Felipe Cardoso - Consultor LSF":
        agent_node = n

if not webhook_node or not agent_node:
    print("ERRO: Webhook ou Agente nao encontrado!")
    exit()

webhook_pos = webhook_node["position"]
agent_pos = agent_node["position"]

# Position the filter between webhook and agent
filter_x = (webhook_pos[0] + agent_pos[0]) // 2
filter_y = webhook_pos[1]

# Create IF node to filter only text messages
filter_node = {
    "parameters": {
        "conditions": {
            "options": {
                "caseSensitive": True,
                "leftValue": "",
                "typeValidation": "loose"
            },
            "conditions": [
                {
                    "id": "filter-text-001",
                    "leftValue": "={{ $json.body.data.message.conversation || $json.body.data.message.extendedTextMessage?.text || '' }}",
                    "rightValue": "",
                    "operator": {
                        "type": "string",
                        "operation": "notEmpty"
                    }
                }
            ],
            "combinator": "and"
        },
        "options": {}
    },
    "id": "filter-msg-001",
    "name": "Filtrar Mensagens Texto",
    "type": "n8n-nodes-base.if",
    "typeVersion": 2.2,
    "position": [filter_x, filter_y]
}

nodes.append(filter_node)

# Rewire connections: Webhook -> Filter -> Agent (instead of Webhook -> Agent)
# Remove old direct connection
if "Webhook WhatsApp" in connections:
    old_conn = connections["Webhook WhatsApp"]
    if "main" in old_conn:
        connections["Webhook WhatsApp"]["main"] = [[{
            "node": "Filtrar Mensagens Texto",
            "type": "main",
            "index": 0
        }]]

# Filter TRUE output -> Agent
connections["Filtrar Mensagens Texto"] = {
    "main": [
        [{
            "node": "Felipe Cardoso - Consultor LSF",
            "type": "main",
            "index": 0
        }],
        []  # FALSE output: do nothing (drop non-text messages)
    ]
}

# Also fix the text expression in the agent to be safer
for n in nodes:
    if n["name"] == "Felipe Cardoso - Consultor LSF":
        params = n.get("parameters", {})
        # Use optional chaining for safer text extraction
        params["text"] = "={{ $json.body.data.message.conversation || $json.body.data.message.extendedTextMessage?.text || $json.body.data.message.imageMessage?.caption || $json.query.chatInput || 'Ola' }}"
        n["parameters"] = params
        print(f"Text expression atualizada (com optional chaining)")
        break

# Deploy
workflow_data = {
    "name": wf["name"],
    "nodes": nodes,
    "connections": connections,
    "settings": wf.get("settings", {}),
    "staticData": wf.get("staticData", None)
}

print(f"\nDeploying {len(nodes)} nodes...")
result = update_workflow(WORKFLOW_ID, workflow_data)
print(f"Deploy OK! Updated: {result.get('updatedAt')}")

# Verify
node_names = [n["name"] for n in result.get("nodes", [])]
print(f"\nNodes: {node_names}")
print(f"Total: {len(node_names)}")

# Verify connections
conns = result.get("connections", {})
webhook_target = conns.get("Webhook WhatsApp", {}).get("main", [[]])[0]
filter_target = conns.get("Filtrar Mensagens Texto", {}).get("main", [[]])[0]
print(f"\nWebhook -> {webhook_target[0]['node'] if webhook_target else 'NADA'}")
print(f"Filtro TRUE -> {filter_target[0]['node'] if filter_target else 'NADA'}")

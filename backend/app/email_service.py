"""Email service via Resend API."""
import resend
from .config import settings

resend.api_key = settings.RESEND_API_KEY

TEMPLATES = {
    "magic_link": {
        "subject": "O seu codigo de acesso — LSF Builder Pro",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #2E75B6; margin: 0;">LSF Builder Pro</h1>
                <p style="color: #666;">Portal de Construtores</p>
            </div>
            <div style="background: #f8f9fa; border-radius: 12px; padding: 30px; text-align: center;">
                <p style="font-size: 16px; color: #333;">O seu codigo de acesso:</p>
                <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #2E75B6; margin: 20px 0;">{code}</div>
                <p style="font-size: 14px; color: #666;">Valido por 10 minutos. Nao partilhe este codigo.</p>
            </div>
            <p style="font-size: 12px; color: #999; text-align: center; margin-top: 30px;">
                Se nao pediu este codigo, ignore este email.
            </p>
        </div>
        """,
    },
    "welcome": {
        "subject": "Bem-vindo ao LSF Builder Pro — 500 creditos gratis!",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #2E75B6;">Bem-vindo ao LSF Builder Pro!</h1>
            </div>
            <p>Ola <strong>{nome}</strong>,</p>
            <p>A sua conta foi criada com sucesso. Tem <strong>500 creditos gratis</strong> para comecar a usar o sistema.</p>
            <div style="background: #e8f4fd; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #2E75B6;">Proximos passos:</h3>
                <ol style="color: #333; line-height: 2;">
                    <li>Aceda ao <a href="{app_url}" style="color: #2E75B6;">portal</a> e configure a persona do seu agente</li>
                    <li>Ligue o seu WhatsApp lendo o QR code</li>
                    <li>O seu agente comeca a responder automaticamente!</li>
                </ol>
            </div>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{app_url}" style="background: #2E75B6; color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none; font-size: 16px;">Aceder ao Portal</a>
            </div>
            <p style="color: #666;">O seu trial gratuito expira em <strong>{trial_dias} dias</strong> ({trial_ate}).</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #999; text-align: center;">LSF Builder Pro | lsfbuilderpro.com</p>
        </div>
        """,
    },
    "trial_expiring": {
        "subject": "O seu trial expira em {dias} dias — LSF Builder Pro",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px;">
            <h1 style="color: #2E75B6; text-align: center;">Trial a expirar</h1>
            <p>Ola <strong>{nome}</strong>,</p>
            <p>O seu trial gratuito expira em <strong>{dias} dias</strong> ({trial_ate}).</p>
            <div style="background: #fff3cd; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <p style="margin: 0;"><strong>Resumo de utilizacao:</strong></p>
                <ul style="line-height: 2;">
                    <li>Creditos usados: <strong>{creditos_usados}</strong></li>
                    <li>Leads qualificados: <strong>{leads_total}</strong></li>
                    <li>Orcamentos gerados: <strong>{orcamentos_total}</strong></li>
                </ul>
            </div>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{app_url}/creditos" style="background: #2E75B6; color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none; font-size: 16px;">Comprar Creditos</a>
            </div>
            <p style="font-size: 12px; color: #999; text-align: center;">LSF Builder Pro | lsfbuilderpro.com</p>
        </div>
        """,
    },
    "low_credits": {
        "subject": "Saldo baixo: {saldo} creditos restantes",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px;">
            <div style="text-align: center;">
                <h1 style="color: #dc3545;">Saldo Baixo</h1>
                <div style="font-size: 48px; font-weight: bold; color: #dc3545; margin: 20px 0;">{saldo}</div>
                <p style="color: #666;">creditos restantes</p>
            </div>
            <p>Ola <strong>{nome}</strong>, o seu saldo esta baixo. Recarregue para continuar a atender leads automaticamente.</p>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{app_url}/creditos" style="background: #2E75B6; color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none;">Recarregar Agora</a>
            </div>
        </div>
        """,
    },
    "purchase_confirmation": {
        "subject": "Compra confirmada — +{creditos} creditos",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px;">
            <div style="text-align: center;">
                <h1 style="color: #28a745;">Compra Confirmada!</h1>
                <div style="font-size: 48px; font-weight: bold; color: #28a745; margin: 20px 0;">+{creditos}</div>
                <p style="color: #666;">creditos adicionados</p>
            </div>
            <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr><td style="padding: 8px 0; color: #666;">Pacote:</td><td style="text-align: right; font-weight: bold;">{pacote}</td></tr>
                    <tr><td style="padding: 8px 0; color: #666;">Valor:</td><td style="text-align: right; font-weight: bold;">{valor} EUR</td></tr>
                    <tr><td style="padding: 8px 0; color: #666;">Saldo actual:</td><td style="text-align: right; font-weight: bold; color: #2E75B6;">{saldo_actual} creditos</td></tr>
                </table>
            </div>
            <p style="font-size: 12px; color: #999; text-align: center;">LSF Builder Pro | lsfbuilderpro.com</p>
        </div>
        """,
    },
    "weekly_report": {
        "subject": "Relatorio semanal — {nome_empresa}",
        "html": """
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px;">
            <h1 style="color: #2E75B6; text-align: center;">Relatorio Semanal</h1>
            <p>Ola <strong>{nome}</strong>, aqui esta o resumo da semana:</p>
            <div style="display: flex; gap: 15px; margin: 20px 0; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 120px; background: #e8f4fd; border-radius: 12px; padding: 20px; text-align: center;">
                    <div style="font-size: 28px; font-weight: bold; color: #2E75B6;">{leads_novos}</div>
                    <div style="font-size: 12px; color: #666;">Leads Novos</div>
                </div>
                <div style="flex: 1; min-width: 120px; background: #d4edda; border-radius: 12px; padding: 20px; text-align: center;">
                    <div style="font-size: 28px; font-weight: bold; color: #28a745;">{orcamentos}</div>
                    <div style="font-size: 12px; color: #666;">Orcamentos</div>
                </div>
                <div style="flex: 1; min-width: 120px; background: #fff3cd; border-radius: 12px; padding: 20px; text-align: center;">
                    <div style="font-size: 28px; font-weight: bold; color: #856404;">{creditos_gastos}</div>
                    <div style="font-size: 12px; color: #666;">Creditos Gastos</div>
                </div>
            </div>
            <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <p><strong>Saldo actual:</strong> {saldo_actual} creditos</p>
                <p><strong>Score medio do agente:</strong> {score_medio}/100</p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{app_url}/dashboard" style="background: #2E75B6; color: white; padding: 14px 40px; border-radius: 8px; text-decoration: none;">Ver Dashboard</a>
            </div>
        </div>
        """,
    },
}


def send_email(to: str, template: str, data: dict) -> bool:
    """Send email using a template. Returns True on success."""
    tmpl = TEMPLATES.get(template)
    if not tmpl:
        return False

    subject = tmpl["subject"].format(**data)
    html = tmpl["html"].format(**data)

    try:
        resend.Emails.send({
            "from": settings.EMAIL_FROM,
            "to": [to],
            "subject": subject,
            "html": html,
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {template} to {to}: {e}")
        return False

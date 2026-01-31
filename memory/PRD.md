# Table Order Direct - PRD

## Problema Original
Sistema de Pedidos para Restaurante com funcionalidades avançadas de personalização, divisão de contas e integração com terminais de pagamento.

## Arquitetura Atual
- **Frontend**: React 18 + TailwindCSS + React Query + Shadcn/UI
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Autenticação**: JWT (Admin)
- **IA**: OpenAI GPT-4o-mini via Emergent LLM Key
- **Pagamentos**: Stripe Checkout (modo teste)

## User Personas
1. **Cliente** - Usa tablet na mesa para ver cardápio e fazer pedidos
2. **Cozinha** - Usa KDS para ver e gerenciar pedidos
3. **Caixa** - Processa pagamentos, divide contas e gerencia mesas
4. **Recepção** - Faz check-in de clientes e avaliações na saída
5. **Garçom** - Atende chamados via tablets com autenticação por PIN
6. **Admin** - Gerencia cardápio, mesas, dispositivos, aparência e configurações

## O Que Foi Implementado

### Sessão Anterior (31/01/2026)
- [x] Migração completa: Express/PostgreSQL → FastAPI/MongoDB
- [x] Bug corrigido: Seções sobrepostas no painel admin
- [x] 6 Mesas + 4 Categorias + 10 Itens de menu

### Sessão Atual (31/01/2026)
#### Sistema de Personalização Completo (Admin)
- [x] Suporte a fundo: cor sólida, imagem ou vídeo animado
- [x] Controle de blur (ativar/desativar + intensidade)
- [x] Cores personalizáveis: primária, secundária, destaque, texto, fundo do menu, fundo dos cards
- [x] Estilos de menu: cards, lista, compacto, elegante
- [x] Fontes: Inter, Playfair Display, Roboto, Poppins, Montserrat
- [x] Temas pré-definidos: quente, frio, elegante, natural, moderno, clássico
- [x] Botões de salvar individuais com feedback visual
- [x] Botão "Salvar Todas as Configurações"

#### Sistema de Caixa Completo
- [x] Pagamento integral (uma pessoa paga tudo)
- [x] Divisão igual (perguntar quantas pessoas, calcular por pessoa)
- [x] Divisão por item (atribuir cada item a uma pessoa)
- [x] Pagamento parcial (múltiplos métodos de pagamento)
- [x] Validação: não permite fechamento sem pagamento total
- [x] Integração Stripe Terminal (POS) em modo teste
- [x] Verificação de conexão POS antes de processar cartão
- [x] Polling de status de pagamento após retorno do Stripe

#### Sistema de Garçons
- [x] CRUD de garçons no Admin
- [x] PIN de acesso para cada garçom
- [x] Verificação de PIN para destravar tablets

#### Sistema de Reinicialização
- [x] Reinício imediato com dupla confirmação
- [x] Agendamento de reinício com data/hora
- [x] Lista de reinícios agendados
- [x] Alerta 1h antes do horário programado (frontend)
- [x] Flag no banco para dispositivos verificarem

#### Integrações e APIs
- [x] API /api/waiters - CRUD de garçons
- [x] API /api/waiters/verify - Verificação de PIN
- [x] API /api/scheduled-restarts - Agendamentos
- [x] API /api/trigger-restart - Reinício imediato
- [x] API /api/check-restart - Verificar se deve reiniciar
- [x] API /api/bills/split - Dividir conta
- [x] API /api/payments/partial - Pagamento parcial
- [x] API /api/stripe/create-terminal-payment - Criar checkout Stripe
- [x] API /api/stripe/check-status/{sessionId} - Status do pagamento
- [x] API /api/pos/check-connection - Verificar POS (MOCKED)
- [x] API /api/item-reviews - Avaliações de itens
- [x] API /api/orders/table/{tableNumber}/last-paid - Última comanda paga
- [x] API /api/ai/chat-with-recommendations - Chat IA com avaliações

## Backlog Prioritizado

### P0 - Crítico (Próxima sessão)
- [ ] Chat de IA nas mesas com sugestões baseadas em avaliações
- [ ] Tablet de recepção para avaliação na saída (selecionar mesa → avaliar itens)
- [ ] Tela de chamada de garçom (congelar até PIN)
- [ ] Relatório de vendas do fim do dia
- [ ] Impressão de comandas/recibos

### P1 - Importante
- [ ] Programa de fidelidade (ativável no admin)
- [ ] Melhorias na interface visual
- [ ] Aplicar personalizações dinamicamente no sistema
- [ ] WebSocket para reinicialização em tempo real

### P2 - Desejável
- [ ] Empacotamento para Windows (Electron)
- [ ] Empacotamento para Android (Capacitor)
- [ ] Sistema de reservas
- [ ] Notificações push
- [ ] Dashboard de analytics
- [ ] Integração com impressoras térmicas

## Próximas Tarefas
1. Implementar Chat de IA nas mesas com sugestões
2. Criar fluxo de avaliação na saída (recepção)
3. Implementar tela de chamada de garçom
4. Adicionar relatório de vendas diário
5. Criar funcionalidade de impressão de comandas

## Credenciais
- **Admin Password**: admin123
- **IA**: Emergent LLM Key (configurada)
- **Stripe**: sk_test_emergent (modo teste)

## URLs
- Frontend: http://localhost:3000
- Backend: http://localhost:8001
- API Docs: http://localhost:8001/docs

## Arquivos Principais
- `/app/backend/server.py` - Backend completo com todas as rotas
- `/app/frontend/src/pages/Admin.js` - Painel admin com 7 abas
- `/app/frontend/src/pages/Cashier.js` - Sistema de caixa com divisão
- `/app/frontend/src/pages/Reception.js` - Check-in de clientes

## Notas Técnicas
- **POS Connection**: Simulado baseado em configuração `terminalEnabled`
- **Stripe**: Cria sessões de checkout reais em modo teste
- **Reinicialização**: Flag no MongoDB para polling pelos dispositivos
- **babel-metadata-plugin**: Desabilitado em craco.config.js (necessário para build)

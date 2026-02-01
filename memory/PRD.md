# Table Order Direct - PRD

## Problema Original
Sistema de Pedidos para Restaurante com funcionalidades avançadas de personalização, divisão de contas e integração com terminais de pagamento.

## Arquitetura Atual
- **Frontend**: React 18 + TailwindCSS + React Query + Shadcn/UI + Framer Motion
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Autenticação**: JWT (Admin)
- **IA**: OpenAI GPT-4o-mini via Emergent LLM Key
- **Pagamentos**: Stripe Checkout (modo teste)

## O Que Foi Implementado

### Sessão Atual (01/02/2026)

#### Sistema de Personalização Aplicado Dinamicamente
- [x] Hook `useThemeSettings` para carregar e aplicar configurações
- [x] Tela Welcome totalmente personalizável (nome, logo, cores, fundo, blur)
- [x] Menu usa configurações de tema dinamicamente
- [x] Suporte a fundo: cor sólida, imagem ou vídeo animado
- [x] Controle de blur (on/off + intensidade)
- [x] 6 cores personalizáveis aplicadas em tempo real
- [x] Estilos de fontes e bordas configuráveis

#### Correções no Admin Panel
- [x] Corrigido `staleTime: Infinity` que impedia atualização dos dados
- [x] Todas as mutações agora usam `refetch()` para atualização imediata
- [x] Adicionado `onError` com feedback visual em todas as operações
- [x] Criar/Editar/Excluir categorias funcionando corretamente
- [x] Criar/Editar/Excluir itens do menu funcionando corretamente
- [x] Criar/Editar/Excluir mesas funcionando corretamente
- [x] Criar/Editar/Excluir garçons funcionando corretamente

#### Sistema de Caixa com Verificação de POS
- [x] Modal de verificação de Terminal POS antes de processar cartão
- [x] Mostra status de conexão (Conectado/Não Detectado)
- [x] Botão "Processar" só habilitado quando POS conectado
- [x] Divisão igual entre pessoas
- [x] Divisão por item consumido
- [x] Pagamento parcial com múltiplos métodos
- [x] Bloqueio de fechamento sem pagamento total

#### Sistema de Reinicialização
- [x] Hook `useRestartListener` para verificar sinais de restart
- [x] Hook `useScheduledRestartAlerts` para alertas 1h antes
- [x] Verificação automática a cada 10 segundos
- [x] Alerta de reinicialização agendada

#### Botão Admin na Tela Inicial
- [x] Botão "Admin" visível na tela Welcome
- [x] Também disponível: Cozinha, Caixa, Recepção

## Backlog Prioritizado

### P0 - Crítico (Próxima sessão)
- [ ] Chat de IA nas mesas com sugestões baseadas em avaliações
- [ ] Tablet de recepção para avaliação na saída
- [ ] Tela de chamada de garçom (congelar até PIN)
- [ ] Relatório de vendas do fim do dia
- [ ] Impressão de comandas/recibos

### P1 - Importante
- [ ] Programa de fidelidade (ativável no admin)
- [ ] WebSocket para reinicialização em tempo real

### P2 - Desejável
- [ ] Empacotamento para Windows (Electron)
- [ ] Empacotamento para Android (Capacitor)
- [ ] Dashboard de analytics
- [ ] Integração com impressoras térmicas

## Credenciais
- **Admin Password**: admin123
- **IA**: Emergent LLM Key (configurada)
- **Stripe**: sk_test_emergent (modo teste)

## URLs
- Frontend: http://localhost:3000
- Backend: http://localhost:8001
- API Docs: http://localhost:8001/docs

## Arquivos Principais
- `/app/backend/server.py` - Backend com todas as rotas
- `/app/frontend/src/pages/Admin.js` - Painel admin com 7 abas
- `/app/frontend/src/pages/Cashier.js` - Sistema de caixa
- `/app/frontend/src/pages/Welcome.js` - Tela inicial personalizável
- `/app/frontend/src/pages/Menu.js` - Menu com tema dinâmico
- `/app/frontend/src/hooks/useThemeSettings.js` - Hook de tema
- `/app/frontend/src/hooks/useRestartListener.js` - Hook de restart

## Notas Técnicas
- **POS Connection**: Simulado baseado em configuração `terminalEnabled`
- **Stripe**: Cria sessões de checkout reais em modo teste
- **Reinicialização**: Flag no MongoDB + polling pelos dispositivos
- **Tema**: Carregado via API e aplicado com CSS-in-JS

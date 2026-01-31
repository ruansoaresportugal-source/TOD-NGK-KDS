# Table Order Direct - PRD

## Problema Original
Sistema de Pedidos para Restaurante migrado de TypeScript/Express/PostgreSQL para React/FastAPI/MongoDB para facilitar empacotamento para Windows (.exe) e Android (APK).

## Arquitetura Atual
- **Frontend**: React 18 + TailwindCSS + React Query
- **Backend**: FastAPI (Python) 
- **Database**: MongoDB
- **Autenticação**: JWT (Admin)
- **IA**: OpenAI GPT-4o-mini via Emergent LLM Key

## User Personas
1. **Cliente** - Usa tablet na mesa para ver cardápio e fazer pedidos
2. **Cozinha** - Usa KDS para ver e gerenciar pedidos
3. **Caixa** - Processa pagamentos e gerencia mesas
4. **Recepção** - Faz check-in de clientes
5. **Admin** - Gerencia cardápio, mesas, dispositivos e configurações

## Core Requirements (Implementados)
- [x] Página inicial (Welcome) com navegação para diferentes módulos
- [x] Cardápio digital com categorias e itens
- [x] Carrinho de compras com preferência de pagamento
- [x] Kitchen Display System (KDS) com colunas Kanban
- [x] Sistema de Caixa com mapa de mesas visual
- [x] Painel Admin com gestão de cardápio/mesas/dispositivos/pagamentos
- [x] Check-in de clientes na Recepção
- [x] Assistente IA para recomendações (preparado)

## O Que Foi Implementado (31/01/2026)
1. **Migração Completa**: Backend de Express para FastAPI, Banco de PostgreSQL para MongoDB
2. **Bug Corrigido**: Seções sobrepostas no painel admin
3. **6 Mesas** cadastradas com dados de seed
4. **4 Categorias** de cardápio: Entradas, Pratos Principais, Bebidas, Sobremesas
5. **10 Itens** de menu com preços, descrições, alérgenos e tempo de preparo
6. **Sistema de Pagamentos**: Terminal POS, MB WAY, Multibanco, Dinheiro

## Backlog Prioritizado

### P0 - Crítico (Próxima sessão)
- [ ] Relatório de vendas ao final do dia
- [ ] Impressão de comandas

### P1 - Importante
- [ ] Programa de fidelidade (ativável no admin)
- [ ] Melhorias na interface visual
- [ ] Empacotamento para Windows (Electron)
- [ ] Empacotamento para Android (Capacitor)

### P2 - Desejável
- [ ] Sistema de reservas
- [ ] Notificações push
- [ ] Dashboard de analytics
- [ ] Integração com impressoras térmicas

## Próximas Tarefas
1. Implementar relatório de vendas diário
2. Adicionar funcionalidade de impressão de comandas
3. Criar sistema de fidelidade com toggle no admin
4. Redesign da interface após funcionalidades principais prontas

## Credenciais
- **Admin Password**: admin123
- **IA**: Emergent LLM Key (já configurada)

## URLs
- Frontend: http://localhost:3000
- Backend: http://localhost:8001
- API Docs: http://localhost:8001/docs

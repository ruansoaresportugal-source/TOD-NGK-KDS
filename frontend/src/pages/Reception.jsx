import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import {
  Users, Utensils, AlertCircle, PartyPopper, Check, ChefHat
} from 'lucide-react';
import { useInactivityTimeout } from '../hooks/useInactivityTimeout';

export default function Reception() {
  const { toast } = useToast();
  const [step, setStep] = useState('table');
  const [selectedTable, setSelectedTable] = useState(null);
  const [form, setForm] = useState({
    partySize: 2,
    allergies: '',
    preferences: '',
    specialOccasion: '',
  });

  useInactivityTimeout();

  const { data: tables, isLoading } = useQuery({
    queryKey: ['/api/tables'],
  });

  const createIntakeMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/intake', data);
      return res.json();
    },
    onSuccess: () => {
      setStep('done');
      toast({ title: 'Check-in realizado!', description: 'Aproveite sua refeição!' });
    },
  });

  const handleSubmit = () => {
    if (!selectedTable) return;
    createIntakeMutation.mutate({
      tableNumber: selectedTable,
      partySize: form.partySize,
      allergies: form.allergies,
      preferences: form.preferences,
      specialOccasion: form.specialOccasion === 'none' ? '' : form.specialOccasion,
    });
  };

  const resetForm = () => {
    setStep('table');
    setSelectedTable(null);
    setForm({
      partySize: 2,
      allergies: '',
      preferences: '',
      specialOccasion: '',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-lg text-white">Carregando...</div>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center bg-slate-800 border-slate-700">
          <CardContent className="pt-8 pb-6 space-y-6">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <Check className="h-10 w-10 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-500">Check-in Completo!</h1>
              <p className="text-gray-400 mt-2">
                Dirija-se à <strong className="text-white">Mesa {selectedTable}</strong>
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Use o tablet da mesa para fazer seus pedidos
              </p>
            </div>
            <Button onClick={resetForm} className="w-full bg-orange-500 hover:bg-orange-600" data-testid="button-new-checkin">
              Próximo Cliente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-4">
      <div className="max-w-2xl mx-auto">
        <header className="text-center mb-8 pt-4">
          <h1 className="text-3xl font-bold text-orange-500 flex items-center justify-center gap-2">
            <ChefHat className="h-8 w-8" />
            Bem-vindo!
          </h1>
          <p className="text-gray-400 mt-2">
            Faça seu check-in para uma experiência personalizada
          </p>
        </header>

        {step === 'table' && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Users className="h-5 w-5" />
                Selecione sua Mesa
              </CardTitle>
              <CardDescription className="text-gray-400">
                Escolha a mesa onde você será acomodado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {tables?.map((table) => (
                  <Button
                    key={table.tableNumber}
                    variant={selectedTable === table.tableNumber ? 'default' : 'outline'}
                    className={`h-20 flex flex-col gap-1 ${
                      selectedTable === table.tableNumber
                        ? 'bg-orange-500 hover:bg-orange-600 text-white'
                        : 'border-slate-600 text-gray-300 hover:bg-slate-700'
                    }`}
                    onClick={() => setSelectedTable(table.tableNumber)}
                    data-testid={`button-table-${table.tableNumber}`}
                  >
                    <span className="text-lg font-bold">Mesa {table.tableNumber}</span>
                    <span className="text-xs opacity-70">{table.seats} lugares</span>
                  </Button>
                ))}
              </div>
              {selectedTable && (
                <Button
                  className="w-full mt-6 bg-orange-500 hover:bg-orange-600"
                  onClick={() => setStep('info')}
                  data-testid="button-continue"
                >
                  Continuar
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {step === 'info' && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Utensils className="h-5 w-5" />
                Suas Preferências
              </CardTitle>
              <CardDescription className="text-gray-400">
                Essas informações ajudam nossa IA a fazer recomendações personalizadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
                <div>
                  <p className="font-medium text-gray-300">Mesa Selecionada</p>
                  <p className="text-2xl font-bold text-orange-500">Mesa {selectedTable}</p>
                </div>
                <Button variant="ghost" onClick={() => setStep('table')} data-testid="button-change-table" className="text-gray-400 hover:text-white">
                  Alterar
                </Button>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Quantas pessoas?</Label>
                <Select
                  value={String(form.partySize)}
                  onValueChange={(v) => setForm({ ...form, partySize: Number(v) })}
                >
                  <SelectTrigger data-testid="select-party-size" className="bg-slate-900 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <SelectItem key={n} value={String(n)} className="text-white hover:bg-slate-700">
                        {n} {n === 1 ? 'pessoa' : 'pessoas'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-gray-300">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  Alergias ou Restrições Alimentares
                </Label>
                <Textarea
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder="Ex: alergia a amendoim, intolerância à lactose, vegetariano..."
                  data-testid="input-allergies"
                  className="bg-slate-900 border-slate-600 text-white placeholder-gray-500"
                />
                <div className="flex flex-wrap gap-2">
                  {['Glúten', 'Lactose', 'Amendoim', 'Frutos do mar', 'Vegetariano', 'Vegano'].map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="cursor-pointer hover:bg-orange-500/20 border-slate-600 text-gray-400 hover:text-orange-500"
                      onClick={() => {
                        const current = form.allergies;
                        const newValue = current ? `${current}, ${tag.toLowerCase()}` : tag.toLowerCase();
                        setForm({ ...form, allergies: newValue });
                      }}
                      data-testid={`badge-${tag.toLowerCase()}`}
                    >
                      + {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Preferências ou Observações</Label>
                <Textarea
                  value={form.preferences}
                  onChange={(e) => setForm({ ...form, preferences: e.target.value })}
                  placeholder="Ex: preferência por pratos leves, gosta de comida apimentada..."
                  data-testid="input-preferences"
                  className="bg-slate-900 border-slate-600 text-white placeholder-gray-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-gray-300">
                  <PartyPopper className="h-4 w-4 text-pink-500" />
                  Ocasião Especial?
                </Label>
                <Select
                  value={form.specialOccasion}
                  onValueChange={(v) => setForm({ ...form, specialOccasion: v })}
                >
                  <SelectTrigger data-testid="select-occasion" className="bg-slate-900 border-slate-600 text-white">
                    <SelectValue placeholder="Selecione (opcional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="none" className="text-white hover:bg-slate-700">Nenhuma</SelectItem>
                    <SelectItem value="birthday" className="text-white hover:bg-slate-700">Aniversário</SelectItem>
                    <SelectItem value="anniversary" className="text-white hover:bg-slate-700">Aniversário de Casamento</SelectItem>
                    <SelectItem value="date" className="text-white hover:bg-slate-700">Encontro Romântico</SelectItem>
                    <SelectItem value="business" className="text-white hover:bg-slate-700">Reunião de Negócios</SelectItem>
                    <SelectItem value="celebration" className="text-white hover:bg-slate-700">Comemoração</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-slate-600 text-gray-300 hover:bg-slate-700"
                  onClick={() => setStep('table')}
                  data-testid="button-back"
                >
                  Voltar
                </Button>
                <Button
                  className="flex-1 bg-orange-500 hover:bg-orange-600"
                  onClick={handleSubmit}
                  disabled={createIntakeMutation.isPending}
                  data-testid="button-submit"
                >
                  {createIntakeMutation.isPending ? 'Salvando...' : 'Confirmar Check-in'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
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
  Users, Utensils, AlertCircle, PartyPopper, Check, ChefHat, Settings
} from 'lucide-react';
import { useInactivityTimeout } from '../hooks/useInactivityTimeout';
import useThemeSettings from '../hooks/useThemeSettings';

export default function Reception() {
  const navigate = useNavigate();
  const theme = useThemeSettings();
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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.backgroundColor }}>
        <div className="animate-pulse text-lg" style={{ color: theme.textColor }}>Carregando...</div>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: theme.backgroundColor }}>
        <Card className="w-full max-w-md text-center" style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
          <CardContent className="pt-8 pb-6 space-y-6">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <Check className="h-10 w-10 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-green-500">Check-in Completo!</h1>
              <p className="mt-2" style={{ color: `${theme.textColor}99` }}>
                Dirija-se à <strong style={{ color: theme.textColor }}>Mesa {selectedTable}</strong>
              </p>
              <p className="text-sm mt-1" style={{ color: `${theme.textColor}66` }}>
                Use o tablet da mesa para fazer seus pedidos
              </p>
            </div>
            <Button 
              onClick={resetForm} 
              className="w-full text-white"
              style={{ backgroundColor: theme.primaryColor }}
              data-testid="button-new-checkin"
            >
              Próximo Cliente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="max-w-2xl mx-auto">
        {/* Admin Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => navigate('/admin')}
            className="p-2 rounded-full transition-colors hover:opacity-80"
            style={{ color: theme.textColor, backgroundColor: `${theme.primaryColor}22` }}
            data-testid="button-admin"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2" style={{ color: theme.primaryColor, fontFamily: theme.fontFamily }}>
            <ChefHat className="h-8 w-8" />
            Bem-vindo!
          </h1>
          <p className="mt-2" style={{ color: `${theme.textColor}99` }}>
            Faça seu check-in para uma experiência personalizada
          </p>
        </header>

        {step === 'table' && (
          <Card style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: theme.textColor }}>
                <Users className="h-5 w-5" />
                Selecione sua Mesa
              </CardTitle>
              <CardDescription style={{ color: `${theme.textColor}99` }}>
                Escolha a mesa onde você será acomodado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {tables?.map((table) => (
                  <Button
                    key={table.tableNumber}
                    variant={selectedTable === table.tableNumber ? 'default' : 'outline'}
                    className="h-20 flex flex-col gap-1"
                    style={{
                      backgroundColor: selectedTable === table.tableNumber ? theme.primaryColor : 'transparent',
                      borderColor: selectedTable === table.tableNumber ? theme.primaryColor : `${theme.textColor}33`,
                      color: selectedTable === table.tableNumber ? '#ffffff' : theme.textColor
                    }}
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
                  className="w-full mt-6 text-white"
                  style={{ backgroundColor: theme.primaryColor }}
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
          <Card style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: theme.textColor }}>
                <Utensils className="h-5 w-5" />
                Suas Preferências
              </CardTitle>
              <CardDescription style={{ color: `${theme.textColor}99` }}>
                Essas informações ajudam nossa IA a fazer recomendações personalizadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div 
                className="flex items-center justify-between p-4 rounded-lg border"
                style={{ backgroundColor: `${theme.primaryColor}11`, borderColor: `${theme.primaryColor}33` }}
              >
                <div>
                  <p className="font-medium" style={{ color: `${theme.textColor}99` }}>Mesa Selecionada</p>
                  <p className="text-2xl font-bold" style={{ color: theme.primaryColor }}>Mesa {selectedTable}</p>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => setStep('table')} 
                  data-testid="button-change-table" 
                  style={{ color: `${theme.textColor}99` }}
                >
                  Alterar
                </Button>
              </div>

              <div className="space-y-2">
                <Label style={{ color: `${theme.textColor}99` }}>Quantas pessoas?</Label>
                <Select
                  value={String(form.partySize)}
                  onValueChange={(v) => setForm({ ...form, partySize: Number(v) })}
                >
                  <SelectTrigger 
                    data-testid="select-party-size" 
                    style={{ backgroundColor: theme.menuBackgroundColor, borderColor: `${theme.textColor}33`, color: theme.textColor }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <SelectItem key={n} value={String(n)} style={{ color: theme.textColor }}>
                        {n} {n === 1 ? 'pessoa' : 'pessoas'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2" style={{ color: `${theme.textColor}99` }}>
                  <AlertCircle className="h-4 w-4" style={{ color: theme.primaryColor }} />
                  Alergias ou Restrições Alimentares
                </Label>
                <Textarea
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder="Ex: alergia a amendoim, intolerância à lactose, vegetariano..."
                  data-testid="input-allergies"
                  style={{ backgroundColor: theme.menuBackgroundColor, borderColor: `${theme.textColor}33`, color: theme.textColor }}
                />
                <div className="flex flex-wrap gap-2">
                  {['Glúten', 'Lactose', 'Amendoim', 'Frutos do mar', 'Vegetariano', 'Vegano'].map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="cursor-pointer"
                      style={{ borderColor: `${theme.textColor}33`, color: `${theme.textColor}99` }}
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
                <Label style={{ color: `${theme.textColor}99` }}>Preferências ou Observações</Label>
                <Textarea
                  value={form.preferences}
                  onChange={(e) => setForm({ ...form, preferences: e.target.value })}
                  placeholder="Ex: preferência por pratos leves, gosta de comida apimentada..."
                  data-testid="input-preferences"
                  style={{ backgroundColor: theme.menuBackgroundColor, borderColor: `${theme.textColor}33`, color: theme.textColor }}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2" style={{ color: `${theme.textColor}99` }}>
                  <PartyPopper className="h-4 w-4 text-pink-500" />
                  Ocasião Especial?
                </Label>
                <Select
                  value={form.specialOccasion}
                  onValueChange={(v) => setForm({ ...form, specialOccasion: v })}
                >
                  <SelectTrigger 
                    data-testid="select-occasion" 
                    style={{ backgroundColor: theme.menuBackgroundColor, borderColor: `${theme.textColor}33`, color: theme.textColor }}
                  >
                    <SelectValue placeholder="Selecione (opcional)" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
                    <SelectItem value="none" style={{ color: theme.textColor }}>Nenhuma</SelectItem>
                    <SelectItem value="birthday" style={{ color: theme.textColor }}>Aniversário</SelectItem>
                    <SelectItem value="anniversary" style={{ color: theme.textColor }}>Aniversário de Casamento</SelectItem>
                    <SelectItem value="date" style={{ color: theme.textColor }}>Encontro Romântico</SelectItem>
                    <SelectItem value="business" style={{ color: theme.textColor }}>Reunião de Negócios</SelectItem>
                    <SelectItem value="celebration" style={{ color: theme.textColor }}>Comemoração</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  style={{ borderColor: `${theme.textColor}33`, color: `${theme.textColor}99` }}
                  onClick={() => setStep('table')}
                  data-testid="button-back"
                >
                  Voltar
                </Button>
                <Button
                  className="flex-1 text-white"
                  style={{ backgroundColor: theme.primaryColor }}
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

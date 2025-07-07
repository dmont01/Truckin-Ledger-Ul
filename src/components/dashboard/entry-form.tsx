'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import type { TruckCategory, TruckEntry } from '@/types';
import { addEntry, updateEntry } from '@/lib/firebase/firestore';
import { useEffect } from 'react';

interface EntryFormProps {
  isOpen: boolean;
  onClose: () => void;
  entry: TruckEntry | null;
  categories: TruckCategory[];
}

const formSchema = z.object({
  description: z.string().min(2, { message: 'La descripción debe tener al menos 2 caracteres.' }).max(100),
  amount: z.coerce.number().positive({ message: 'El monto debe ser positivo.' }),
  type: z.enum(['ingreso', 'gasto'], { required_error: 'Debes seleccionar un tipo.' }),
  category: z.string({ required_error: 'Por favor, selecciona una categoría.' }),
});

export function EntryForm({ isOpen, onClose, entry, categories }: EntryFormProps) {
  const { toast } = useToast();
  const { user, guestData } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      amount: 0,
      type: 'gasto',
      category: '',
    },
  });

  useEffect(() => {
    if (entry) {
      form.reset({
        description: entry.description,
        amount: entry.amount,
        type: entry.type,
        category: entry.category,
      });
    } else {
      form.reset({
        description: '',
        amount: 0,
        type: 'gasto',
        category: '',
      });
    }
  }, [entry, form, isOpen]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Debes iniciar sesión.' });
      return;
    }

    if (user.isAnonymous && guestData) {
      const data = { ...values };
      if (entry) {
        guestData.updateEntry(entry.id!, data);
      } else {
        guestData.addEntry(data);
      }
      toast({ title: 'Éxito', description: `Registro ${entry ? 'actualizado' : 'añadido'} con éxito.` });
      onClose();
      return;
    }

    const data = { ...values, userId: user.uid };
    const error = entry ? await updateEntry(entry.id!, data) : await addEntry(data);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: `Error al ${entry ? 'actualizar' : 'añadir'} el registro.` });
    } else {
      toast({ title: 'Éxito', description: `Registro ${entry ? 'actualizado' : 'añadido'} con éxito.` });
      onClose();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{entry ? 'Editar Registro' : 'Añadir Nuevo Registro'}</DialogTitle>
          <DialogDescription>
            {entry ? 'Actualiza los detalles de tu transacción.' : 'Completa los detalles de tu nueva transacción.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Tanqueo de ACPM" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monto</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Tipo</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="ingreso" />
                        </FormControl>
                        <FormLabel className="font-normal">Ingreso</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="gasto" />
                        </FormControl>
                        <FormLabel className="font-normal">Gasto</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoría</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger disabled={categories.length === 0}>
                        <SelectValue placeholder={categories.length > 0 ? "Selecciona una categoría" : "Por favor, añade una categoría primero"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

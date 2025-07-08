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
import { useData } from '@/hooks/use-auth';
import type { TruckCategory, TruckEntry } from '@/types';
import { useEffect, useState, useRef, useCallback } from 'react';
import { getCategorySuggestion } from '@/app/actions';
import { Lightbulb, Loader2 } from 'lucide-react';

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
  const { addEntry, updateEntry } = useData();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const suggestionTimeout = useRef<NodeJS.Timeout>();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      amount: 0,
      type: 'gasto',
      category: '',
    },
  });

  const descriptionValue = form.watch('description');
  const typeValue = form.watch('type');

  const handleSuggestion = useCallback(async (description: string) => {
    if (description.trim().length < 5 || categories.length === 0) {
      return;
    }
    setIsSuggesting(true);
    const categoryNames = categories.map(c => c.name);
    const { category: suggestedCategory, error } = await getCategorySuggestion({ description, categories: categoryNames });
    if (error) {
      console.error(error);
    } else if (suggestedCategory) {
      const foundCategory = categories.find(c => c.name.toLowerCase() === suggestedCategory.toLowerCase());
      if (foundCategory) {
        form.setValue('category', foundCategory.name, { shouldValidate: true });
      }
    }
    setIsSuggesting(false);
  }, [categories, form]);

  useEffect(() => {
    if (suggestionTimeout.current) {
      clearTimeout(suggestionTimeout.current);
    }
    if (descriptionValue && !entry) { // No sugerir en modo edición
      suggestionTimeout.current = setTimeout(() => {
        handleSuggestion(descriptionValue);
      }, 1000); 
    }
    return () => {
      if (suggestionTimeout.current) {
        clearTimeout(suggestionTimeout.current);
      }
    };
  }, [descriptionValue, entry, handleSuggestion]);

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

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (entry) {
      updateEntry(entry.id!, values);
    } else {
      addEntry(values);
    }

    toast({ title: 'Éxito', description: `Registro ${entry ? 'actualizado' : 'añadido'} con éxito.` });
    onClose();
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
                  <FormLabel className="flex items-center gap-2">
                    Categoría
                    {isSuggesting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    ) : (
                      <Lightbulb className="h-4 w-4 text-yellow-400" />
                    )}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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

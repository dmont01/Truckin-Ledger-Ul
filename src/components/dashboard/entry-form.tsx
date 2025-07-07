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
  description: z.string().min(2, { message: 'Description must be at least 2 characters.' }).max(100),
  amount: z.coerce.number().positive({ message: 'Amount must be positive.' }),
  type: z.enum(['ingreso', 'gasto'], { required_error: 'You need to select a type.' }),
  category: z.string({ required_error: 'Please select a category.' }),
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
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
      return;
    }

    if (user.isAnonymous && guestData) {
      const data = { ...values };
      if (entry) {
        guestData.updateEntry(entry.id!, data);
      } else {
        guestData.addEntry(data);
      }
      toast({ title: 'Success', description: `Entry ${entry ? 'updated' : 'added'} successfully.` });
      onClose();
      return;
    }

    const data = { ...values, userId: user.uid };
    const error = entry ? await updateEntry(entry.id!, data) : await addEntry(data);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: `Failed to ${entry ? 'update' : 'add'} entry.` });
    } else {
      toast({ title: 'Success', description: `Entry ${entry ? 'updated' : 'added'} successfully.` });
      onClose();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{entry ? 'Edit Entry' : 'Add New Entry'}</DialogTitle>
          <DialogDescription>
            {entry ? 'Update the details of your transaction.' : 'Fill in the details for your new transaction.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Diesel fill-up" {...field} />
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
                  <FormLabel>Amount</FormLabel>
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
                  <FormLabel>Type</FormLabel>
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
                        <FormLabel className="font-normal">Income</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="gasto" />
                        </FormControl>
                        <FormLabel className="font-normal">Expense</FormLabel>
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
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger disabled={categories.length === 0}>
                        <SelectValue placeholder={categories.length > 0 ? "Select a category" : "Please add a category first"} />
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
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

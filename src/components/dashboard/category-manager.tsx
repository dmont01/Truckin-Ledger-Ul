
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useData } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Trash2, PlusCircle, Tag, FolderKanban, Pencil, Check, X } from 'lucide-react';
import type { TruckCategory } from '@/types';
import { ScrollArea } from '../ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';

interface CategoryManagerProps {
  categories: TruckCategory[];
  children: React.ReactNode;
}

export function CategoryManager({ categories, children }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editedCategoryName, setEditedCategoryName] = useState('');

  const { addCategory, deleteCategory, updateCategory } = useData();
  const { toast } = useToast();

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    if (categories.some(c => c.name.toLowerCase() === newCategoryName.trim().toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Categoría Duplicada',
            description: `Ya existe una categoría con el nombre "${newCategoryName.trim()}".`,
        });
        return;
    }

    setIsSubmitting(true);
    addCategory({ name: newCategoryName.trim() });
    toast({
      title: 'Éxito',
      description: 'Categoría añadida con éxito.',
    });
    setNewCategoryName('');
    setIsSubmitting(false);
  };
  
  const handleDeleteCategory = (categoryId: string) => {
    deleteCategory(categoryId);
    toast({
        title: "Éxito",
        description: "Categoría eliminada.",
    });
  };

  const handleStartEdit = (category: TruckCategory) => {
    setEditingCategoryId(category.id!);
    setEditedCategoryName(category.name);
  };

  const handleCancelEdit = () => {
    setEditingCategoryId(null);
    setEditedCategoryName('');
  };

  const handleUpdateCategory = () => {
    if (!editedCategoryName.trim() || !editingCategoryId) return;

    if (categories.some(c => c.name.toLowerCase() === editedCategoryName.trim().toLowerCase() && c.id !== editingCategoryId)) {
        toast({
            variant: 'destructive',
            title: 'Categoría Duplicada',
            description: `Ya existe una categoría con el nombre "${editedCategoryName.trim()}".`,
        });
        return;
    }
    
    setIsSubmitting(true);
    updateCategory(editingCategoryId, { name: editedCategoryName.trim() });
    toast({
      title: 'Éxito',
      description: 'Categoría actualizada con éxito.',
    });
    handleCancelEdit();
    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gestionar Categorías</DialogTitle>
          <DialogDescription>Añade, visualiza, edita o elimina tus categorías personalizadas aquí.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddCategory}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Nombre
              </Label>
              <Input
                id="name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Ej: Combustible, Mantenimiento"
                className="col-span-3"
                disabled={isSubmitting}
              />
            </div>
          </div>
          <DialogFooter>
             <Button type="submit" disabled={isSubmitting || !newCategoryName.trim()}>
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Categoría
            </Button>
          </DialogFooter>
        </form>

        <div className="mt-4">
            <h3 className="mb-2 text-sm font-medium text-muted-foreground flex items-center"><FolderKanban className="mr-2 h-4 w-4" /> Categorías Existentes</h3>
            <ScrollArea className="h-40 rounded-md border">
                <div className="p-4">
                {categories.length > 0 ? (
                    <ul className="space-y-2">
                        {categories.map((category) => (
                          <li key={category.id} className="flex items-center justify-between rounded-md bg-accent/50 p-2 text-sm">
                            {editingCategoryId === category.id ? (
                              <div className="flex w-full items-center gap-2">
                                <Input
                                  value={editedCategoryName}
                                  onChange={(e) => setEditedCategoryName(e.target.value)}
                                  className="h-8 flex-1"
                                  disabled={isSubmitting}
                                  autoFocus
                                />
                                <Button size="icon" className="h-8 w-8" onClick={handleUpdateCategory} disabled={isSubmitting}>
                                  <Check className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancelEdit} disabled={isSubmitting}>
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <>
                                <span className="flex items-center"><Tag className="mr-2 h-4 w-4 text-muted-foreground" />{category.name}</span>
                                <div className='flex items-center'>
                                  <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => handleStartEdit(category)}>
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive/70 hover:text-destructive">
                                              <Trash2 className="h-4 w-4" />
                                          </Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                          <AlertDialogHeader>
                                          <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                              Esta acción no se puede deshacer. Esto eliminará permanentemente la categoría "{category.name}".
                                          </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleDeleteCategory(category.id!)}>Eliminar</AlertDialogAction>
                                          </AlertDialogFooter>
                                      </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </>
                            )}
                          </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-sm text-muted-foreground">Aún no hay categorías.</p>
                )}
                </div>
            </ScrollArea>
        </div>
        
        <DialogFooter className="mt-4">
            <DialogClose asChild>
                <Button variant="outline">Cerrar</Button>
            </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

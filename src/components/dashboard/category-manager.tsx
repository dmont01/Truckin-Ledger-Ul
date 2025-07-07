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
import { useAuth } from '@/hooks/use-auth';
import { addCategory, deleteCategory } from '@/lib/firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Trash2, PlusCircle, Tag, FolderKanban } from 'lucide-react';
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
  const { user, guestData } = useAuth();
  const { toast } = useToast();

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim() || !user) return;

    // Check for duplicate category name (case-insensitive)
    if (categories.some(c => c.name.toLowerCase() === newCategoryName.trim().toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Duplicate Category',
            description: `A category named "${newCategoryName.trim()}" already exists.`,
        });
        return;
    }

    setIsSubmitting(true);
    
    if (user.isAnonymous && guestData) {
        guestData.addCategory({ name: newCategoryName.trim() });
        toast({ title: 'Success', description: 'Category added successfully.' });
        setNewCategoryName('');
    } else {
        const error = await addCategory({ name: newCategoryName.trim(), userId: user.uid });
        if (error) {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to add category.',
          });
        } else {
          toast({
            title: 'Success',
            description: 'Category added successfully.',
          });
          setNewCategoryName('');
        }
    }
    
    setIsSubmitting(false);
  };
  
  const handleDeleteCategory = async (categoryId: string) => {
    if (user?.isAnonymous && guestData) {
        guestData.deleteCategory(categoryId);
        toast({
            title: "Success",
            description: "Category deleted.",
        });
    } else {
        const error = await deleteCategory(categoryId);
        if(error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to delete category.",
            });
        } else {
            toast({
                title: "Success",
                description: "Category deleted.",
            });
        }
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Manage Categories</DialogTitle>
          <DialogDescription>Add, view, or remove your custom categories here.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddCategory}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="e.g., Fuel, Maintenance"
                className="col-span-3"
                disabled={isSubmitting}
              />
            </div>
          </div>
          <DialogFooter>
             <Button type="submit" disabled={isSubmitting || !newCategoryName.trim()}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Category
            </Button>
          </DialogFooter>
        </form>

        <div className="mt-4">
            <h3 className="mb-2 text-sm font-medium text-muted-foreground flex items-center"><FolderKanban className="mr-2 h-4 w-4" /> Existing Categories</h3>
            <ScrollArea className="h-40 rounded-md border">
                <div className="p-4">
                {categories.length > 0 ? (
                    <ul className="space-y-2">
                        {categories.map((category) => (
                            <li key={category.id} className="flex items-center justify-between rounded-md bg-accent/50 p-2 text-sm">
                                <span className="flex items-center"><Tag className="mr-2 h-4 w-4 text-muted-foreground" />{category.name}</span>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive/70 hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the "{category.name}" category.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteCategory(category.id!)}>Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-sm text-muted-foreground">No categories yet.</p>
                )}
                </div>
            </ScrollArea>
        </div>
        
        <DialogFooter className="mt-4">
            <DialogClose asChild>
                <Button variant="outline">Close</Button>
            </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

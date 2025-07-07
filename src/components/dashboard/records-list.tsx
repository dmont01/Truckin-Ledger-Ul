'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { TruckCategory, TruckEntry } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { deleteEntry } from '@/lib/firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Skeleton } from '../ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

interface RecordsListProps {
  entries: TruckEntry[];
  categories: TruckCategory[]; // Not used directly, but might be needed for mapping later
  onEdit: (entry: TruckEntry) => void;
  isLoading: boolean;
}

export function RecordsList({ entries, onEdit, isLoading }: RecordsListProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<TruckEntry | null>(null);
  const { toast } = useToast();
  const { user, guestData } = useAuth();

  const handleDelete = async () => {
    if (!entryToDelete) return;
    
    if (user?.isAnonymous && guestData) {
        guestData.deleteEntry(entryToDelete.id!);
        toast({
            title: 'Success',
            description: 'Entry deleted.',
          });
    } else {
        const error = await deleteEntry(entryToDelete.id!);
        if (error) {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to delete entry.',
          });
        } else {
          toast({
            title: 'Success',
            description: 'Entry deleted.',
          });
        }
    }

    setEntryToDelete(null);
    setIsDeleteDialogOpen(false);
  };

  const openDeleteDialog = (entry: TruckEntry) => {
    setEntryToDelete(entry);
    setIsDeleteDialogOpen(true);
  };
  
  const renderTable = (filteredEntries: TruckEntry[]) => {
    if(isLoading) {
      return (
        <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 rounded-md border">
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-8 w-1/4" />
                </div>
            ))}
        </div>
      )
    }

    if (filteredEntries.length === 0) {
      return (
        <div className="text-center text-muted-foreground p-8">
          No records found for this filter.
        </div>
      );
    }

    return (
    <ScrollArea className="h-[400px]">
      <Table>
        <TableHeader className="sticky top-0 bg-background">
          <TableRow>
            <TableHead>Description</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEntries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="font-medium">{entry.description}</TableCell>
              <TableCell>{entry.category}</TableCell>
              <TableCell>{entry.timestamp ? format(entry.timestamp.toDate(), 'PPP') : <span className="text-muted-foreground">Processing...</span>}</TableCell>
              <TableCell className={`text-right font-semibold ${entry.type === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                {entry.type === 'ingreso' ? '+' : '-'}{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(entry.amount)}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(entry)}>
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDeleteDialog(entry)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>A list of your recent income and expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="ingreso">Income</TabsTrigger>
            <TabsTrigger value="gasto">Expenses</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            {renderTable(entries)}
          </TabsContent>
          <TabsContent value="ingreso">
            {renderTable(entries.filter((e) => e.type === 'ingreso'))}
          </TabsContent>
          <TabsContent value="gasto">
             {renderTable(entries.filter((e) => e.type === 'gasto'))}
          </TabsContent>
        </Tabs>
        
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this entry.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setEntryToDelete(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

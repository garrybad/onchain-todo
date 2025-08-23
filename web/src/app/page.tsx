"use client";

import { useState } from "react";
import { getContract } from "../lib/contract";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Checkbox } from "@/components/ui/checkbox"
import toast, { Toaster } from "react-hot-toast";
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Plus, CheckCircle2, Circle, Trash2, RefreshCcw } from "lucide-react"

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [removeId, setRemoveId] = useState<number | null>(null);
  const [toggleId, setToggleId] = useState<number | null>(null);

  async function addTodo() {
    const loadingToast = toast.loading('Adding todo...');
    try {
      const contract = await getContract();
      const tx = await contract.addTask(newTodo);
      await tx.wait();
      setNewTodo("");
      loadTodos();
      toast.success('Successfully added!', { id: loadingToast });
    } catch (err) {
      toast.error("Failed to add todo.", { id: loadingToast });
      console.error(err);
    }
  }

  async function loadTodos() {
    const loadingToast = toast.loading('Loading todos...');
    try {
      const contract = await getContract();
      const tasks = await contract.getMyTasks();
      const formatted = tasks.map((t: any) => ({
        id: Number(t.id),
        text: t.text,
        completed: t.completed,   // adjust field name according to your solidity struct
        // deleted: t.isDeleted ?? false,
      }));

      console.log('task list', formatted);
      setTodos(formatted);
      toast.success('Successfully loaded!', { id: loadingToast });
    } catch (err) {
      toast.error("Failed to load todos.", { id: loadingToast });
      console.error(err);
    }
  }

  async function removeTodo(id: number | null) {
    const loadingToast = toast.loading('Removing todo...');
    try {
      const contract = await getContract();
      const tx = await contract.remove(id);
      await tx.wait();
      loadTodos();
      toast.success('Successfully removed!', { id: loadingToast });
    } catch (err) {
      toast.error("Invalid id.", { id: loadingToast });
      console.error(err);
    }
  }

  async function toggleTodo(id: number | null) {
    const loadingToast = toast.loading('Updating todo...');
    try {
      const contract = await getContract();
      const tx = await contract.toggle(id);
      await tx.wait();
      loadTodos();
      toast.success('Todo completed!', { id: loadingToast });
    } catch (err) {
      toast.error("Invalid id.", { id: loadingToast });
      console.error(err);
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo()
    }
  }

  const activeTodos = todos.filter((todo) => !todo.completed);
  const completedTodos = todos.filter((todo) => todo.completed);

  return (
    <main className="p-8 relative z-20 max-w-4xl mx-auto">
      <Toaster />

      <div className="flex justify-center">
        <div
          className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 backdrop-blur-sm mb-4 relative"
          style={{
            filter: "url(#glass-effect)",
          }}
        >
          <div className="absolute top-0 left-1 right-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full" />
          <span className="text-white/90 text-xl font-light relative z-10">✨ Todo App</span>
        </div>
      </div>


      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex gap-3 mb-4">
            <Input
              type="text"
              placeholder="Add a new task..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 text-lg"
            />
            <Button onClick={addTodo} size="lg" className="px-6 cursor-pointer bg-green-500 hover:bg-green-600">
              <Plus className="w-5 h-5 mr-2" />
              Add Task
            </Button>
          </div>
          <Button onClick={loadTodos} size="lg" className="px-6 cursor-pointer bg-blue-500 hover:bg-blue-600">
            <RefreshCcw className="w-5 h-5 mr-2" />
            Load Task
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{todos.length}</div>
            <div className="text-sm text-muted-foreground">Total Tasks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-500">{activeTodos.length}</div>
            <div className="text-sm text-muted-foreground">Active Tasks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-500">{completedTodos.length}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Tasks */}
      {activeTodos.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-white">
            <Circle className="w-5 h-5 text-accent" />
            Active Tasks ({activeTodos.length})
          </h2>
          <div className="space-y-3">
            {activeTodos.map((todo) => (
              <Card key={todo.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={todo.completed}
                      onCheckedChange={() => toggleTodo(todo.id)}
                      className="w-5 h-5 cursor-pointer"
                    />
                    <span className="flex-1 text-lg">{todo.id}. {todo.text}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTodo(todo.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Completed Tasks */}
      {completedTodos.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-white">
            <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
            Completed Tasks ({completedTodos.length})
          </h2>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <Card key={todo.id} className="bg-white/5 backdrop-blur-sm border-none" style={{
                filter: "url(#glass-effect)",
              }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={todo.completed}
                      onCheckedChange={() => toggleTodo(todo.id)}
                      className="w-5 h-5"
                    />
                    <span className="flex-1 text-lg line-through text-muted-foreground">{todo.id}. {todo.text}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTodo(todo.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {todos.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <CheckCircle2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No tasks yet</h3>
            <p className="text-muted-foreground">Add your first task above to get started!</p>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, FileText, Clock, Target, Crown, Sparkles, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Project {
  id: string;
  title: string;
  description?: string;
  current_word_count: number;
  target_word_count: number;
  updated_at: string;
  genre?: string;
  status?: string;
}

interface DashboardProps {
  onNavigateToWorkspace: (projectId: string) => void;
  userTier: 'free' | 'starter' | 'pro' | 'premium';
  onSignOut: () => void;
}

const Dashboard = ({ onNavigateToWorkspace, userTier, onSignOut }: DashboardProps) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    genre: '',
    target_word_count: 80000
  });
  const { toast } = useToast();

  const getTierLimits = () => {
    switch (userTier) {
      case 'free': return { projects: 1, wordsPerProject: 10000 };
      case 'starter': return { projects: 3, wordsPerProject: 50000 };
      case 'pro': return { projects: 5, wordsPerProject: 100000 };
      case 'premium': return { projects: -1, wordsPerProject: 100000 }; // unlimited
      default: return { projects: 1, wordsPerProject: 10000 };
    }
  };

  const limits = getTierLimits();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast({
        title: "Error",
        description: "Failed to load projects",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createOrUpdateProject = async () => {
    if (!editingProject && limits.projects !== -1 && projects.length >= limits.projects) {
      toast({
        title: "Upgrade Required",
        description: "Upgrade your plan to create more projects",
        variant: "destructive",
      });
      return;
    }

    if (!newProject.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a project title",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (editingProject) {
        // Update existing project
        const { data, error } = await supabase
          .from('projects')
          .update({
            title: newProject.title,
            description: newProject.description,
            genre: newProject.genre,
            target_word_count: newProject.target_word_count,
          })
          .eq('id', editingProject.id)
          .select()
          .maybeSingle();

        if (error) throw error;

        setProjects(projects.map(p => p.id === editingProject.id ? data : p));
        toast({
          title: "Project Updated",
          description: "Your project has been updated successfully",
        });
      } else {
        // Create new project
        const { data, error } = await supabase
          .from('projects')
          .insert({
            title: newProject.title,
            description: newProject.description,
            genre: newProject.genre,
            target_word_count: newProject.target_word_count,
            current_word_count: 0,
            status: 'active',
            user_id: user.id
          })
          .select()
          .maybeSingle();

        if (error) throw error;

        setProjects([data, ...projects]);
        toast({
          title: "Project Created",
          description: "Your new project has been created successfully",
        });
      }

      setIsCreateDialogOpen(false);
      setEditingProject(null);
      setNewProject({ title: '', description: '', genre: '', target_word_count: 80000 });
    } catch (error) {
      console.error('Error creating/updating project:', error);
      toast({
        title: "Error",
        description: `Failed to ${editingProject ? 'update' : 'create'} project`,
        variant: "destructive",
      });
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;

      setProjects(projects.filter(p => p.id !== projectId));
      toast({
        title: "Project Deleted",
        description: "Project has been permanently deleted",
      });
    } catch (error) {
      console.error('Error deleting project:', error);
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      });
    }
  };

  const getTierBadge = () => {
    const badges = {
      free: <Badge variant="secondary">Free</Badge>,
      starter: <Badge variant="default" className="bg-accent"><Sparkles className="w-3 h-3 mr-1" />Starter</Badge>,
      pro: <Badge variant="default" className="bg-primary"><Crown className="w-3 h-3 mr-1" />Pro</Badge>,
      premium: <Badge variant="default" className="bg-gradient-to-r from-primary to-accent"><Sparkles className="w-3 h-3 mr-1" />Premium</Badge>
    };
    return badges[userTier];
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">MythoScript.pro</h1>
              <p className="text-muted-foreground">Your Writing Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              {getTierBadge()}
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>{editingProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
                    <DialogDescription>
                      {editingProject ? 'Update your project details.' : 'Start a new writing project. You can always change these details later.'}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newProject.title}
                        onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                        placeholder="Enter your novel title"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newProject.description}
                        onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                        placeholder="Brief description of your story"
                        rows={3}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="genre">Genre</Label>
                      <Select value={newProject.genre} onValueChange={(value) => setNewProject({...newProject, genre: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a genre" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fantasy">Fantasy</SelectItem>
                          <SelectItem value="sci-fi">Science Fiction</SelectItem>
                          <SelectItem value="romance">Romance</SelectItem>
                          <SelectItem value="mystery">Mystery</SelectItem>
                          <SelectItem value="thriller">Thriller</SelectItem>
                          <SelectItem value="historical">Historical Fiction</SelectItem>
                          <SelectItem value="literary">Literary Fiction</SelectItem>
                          <SelectItem value="young-adult">Young Adult</SelectItem>
                          <SelectItem value="horror">Horror</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="target">Target Word Count</Label>
                      <Input
                        id="target"
                        type="number"
                        value={newProject.target_word_count}
                        onChange={(e) => setNewProject({...newProject, target_word_count: parseInt(e.target.value)})}
                        min="1000"
                        max="500000"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => {
                      setIsCreateDialogOpen(false);
                      setEditingProject(null);
                      setNewProject({ title: '', description: '', genre: '', target_word_count: 80000 });
                    }}>
                      Cancel
                    </Button>
                    <Button onClick={createOrUpdateProject}>
                      {editingProject ? 'Update Project' : 'Create Project'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{projects.length}</div>
              <p className="text-xs text-muted-foreground">
                {limits.projects === -1 ? 'Unlimited' : `${projects.length}/${limits.projects}`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Words</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {projects.reduce((sum, p) => sum + (p.current_word_count || 0), 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Across all projects</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Average Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round(projects.reduce((sum, p) => sum + ((p.current_word_count || 0) / (p.target_word_count || 1) * 100), 0) / projects.length || 0)}%
              </div>
              <p className="text-xs text-muted-foreground">Completion rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Word Limit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {limits.wordsPerProject.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Per project</p>
            </CardContent>
          </Card>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-5 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-2 bg-muted rounded"></div>
                    <div className="flex justify-between">
                      <div className="h-3 bg-muted rounded w-1/3"></div>
                      <div className="h-3 bg-muted rounded w-1/4"></div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <div className="h-8 bg-muted rounded flex-1"></div>
                      <div className="h-8 bg-muted rounded w-20"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const progress = ((project.current_word_count || 0) / (project.target_word_count || 1)) * 100;
              const isOverLimit = (project.current_word_count || 0) > limits.wordsPerProject;
              
              return (
                <Card 
                  key={project.id} 
                  className={`group cursor-pointer hover:shadow-lg transition-all duration-300 animate-fade-in ${isOverLimit ? 'border-destructive' : 'hover:border-primary/50'}`}
                  onClick={() => onNavigateToWorkspace(project.id)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{project.title}</CardTitle>
                        <CardDescription className="truncate">
                          {project.genre || 'No genre specified'}
                        </CardDescription>
                        {project.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {project.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <Badge variant={isOverLimit ? "destructive" : "secondary"} className="text-xs">
                          {project.status === 'completed' ? 'Completed' : isOverLimit ? 'Over Limit' : 'Active'}
                        </Badge>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProject(project);
                              setNewProject({
                                title: project.title,
                                description: project.description || '',
                                genre: project.genre || '',
                                target_word_count: project.target_word_count || 80000
                              });
                              setIsCreateDialogOpen(true);
                            }}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete this project?')) {
                                deleteProject(project.id);
                              }
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={Math.min(progress, 100)} className="h-2" />
                      </div>
                      
                      <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <FileText className="w-4 h-4 mr-1" />
                          {(project.current_word_count || 0).toLocaleString()} / {(project.target_word_count || 0).toLocaleString()}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-4 h-4 mr-1" />
                          {new Date(project.updated_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="text-center py-12 animate-fade-in">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">Create your first novel project to get started</p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Project
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
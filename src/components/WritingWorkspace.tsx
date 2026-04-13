import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, Target, FileText, Sparkles, Zap, Plus, BookOpen, Download, Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import AIWritingAssistant from './AIWritingAssistant';
import VoiceInterface from './VoiceInterface';
import { exportProjectAsTxt, exportProjectAsMarkdown, exportProjectAsRTF } from '@/utils/ExportUtils';

interface Project {
  id: string;
  title: string;
  description?: string;
  current_word_count: number;
  target_word_count: number;
  genre?: string;
  status?: string;
}

interface Document {
  id: string;
  title: string;
  content?: string;
  word_count: number;
  order_index: number;
  updated_at: string;
}

interface WritingWorkspaceProps {
  projectId: string | null;
  onBackToDashboard: () => void;
  userTier: 'free' | 'starter' | 'pro' | 'premium';
  onSignOut: () => void;
}

const WritingWorkspace = ({ projectId, onBackToDashboard, userTier, onSignOut }: WritingWorkspaceProps) => {
  const [project, setProject] = useState<Project | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const { toast } = useToast();

  const activeDocument = documents.find(doc => doc.id === activeDocumentId);
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const characterCount = content.length;
  const totalWords = project?.current_word_count || 0;
  const targetWords = project?.target_word_count || 80000;
  const progress = (totalWords / targetWords) * 100;

  const getTierLimits = () => {
    switch (userTier) {
      case 'free': return { wordsPerProject: 10000, aiSuggestions: 5 };
      case 'pro': return { wordsPerProject: 100000, aiSuggestions: 50 };
      case 'premium': return { wordsPerProject: 100000, aiSuggestions: -1 }; // unlimited
      default: return { wordsPerProject: 10000, aiSuggestions: 5 };
    }
  };

  const limits = getTierLimits();
  const isOverLimit = totalWords > limits.wordsPerProject;

  useEffect(() => {
    if (projectId) {
      fetchProject();
      fetchDocuments();
    }
  }, [projectId]);

  useEffect(() => {
    if (documents.length > 0 && !activeDocumentId) {
      setActiveDocumentId(documents[0].id);
      setContent(documents[0].content || '');
    }
  }, [documents, activeDocumentId]);

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .maybeSingle();

      if (error) throw error;
      setProject(data);
    } catch (error) {
      console.error('Error fetching project:', error);
      toast({
        title: "Error",
        description: "Failed to load project",
        variant: "destructive",
      });
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('project_id', projectId)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setDocuments(data || []);
      
      // If no documents exist, create a default one
      if (!data || data.length === 0) {
        await createDocument('Chapter 1', 0);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({
        title: "Error",
        description: "Failed to load documents",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async (title: string, orderIndex: number) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !projectId) return;

      const { data, error } = await supabase
        .from('documents')
        .insert({
          title,
          content: '',
          project_id: projectId,
          user_id: user.id,
          order_index: orderIndex,
          word_count: 0
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      
      setDocuments([...documents, data]);
      setActiveDocumentId(data.id);
      setContent('');
      
      toast({
        title: "Document Created",
        description: `"${title}" has been added to your project`,
      });
    } catch (error) {
      console.error('Error creating document:', error);
      toast({
        title: "Error",
        description: "Failed to create document",
        variant: "destructive",
      });
    }
  };

  const handleSave = async () => {
    if (!activeDocumentId || !content) return;
    
    setIsSaving(true);
    try {
      const newWordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
      
      const { error } = await supabase
        .from('documents')
        .update({
          content,
          word_count: newWordCount,
          updated_at: new Date().toISOString()
        })
        .eq('id', activeDocumentId);

      if (error) throw error;

      // Update the document in local state
      setDocuments(docs => docs.map(doc => 
        doc.id === activeDocumentId 
          ? { ...doc, content, word_count: newWordCount, updated_at: new Date().toISOString() }
          : doc
      ));

      setLastSaved(new Date());
      
      // Recalculate project word count
      await updateProjectWordCount();
      
      toast({
        title: "Saved",
        description: "Your work has been saved to the cloud.",
      });
    } catch (error) {
      console.error('Error saving document:', error);
      toast({
        title: "Error",
        description: "Failed to save document",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateProjectWordCount = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('word_count')
        .eq('project_id', projectId);

      if (error) throw error;

      const totalWordCount = data.reduce((sum, doc) => sum + (doc.word_count || 0), 0);
      
      await supabase
        .from('projects')
        .update({ current_word_count: totalWordCount })
        .eq('id', projectId);

      if (project) {
        setProject({ ...project, current_word_count: totalWordCount });
      }
    } catch (error) {
      console.error('Error updating project word count:', error);
    }
  };

  const switchDocument = async (documentId: string) => {
    // Save current document if there are changes
    if (activeDocumentId && content !== (activeDocument?.content || '')) {
      await handleSave();
    }
    
    const doc = documents.find(d => d.id === documentId);
    if (doc) {
      setActiveDocumentId(documentId);
      setContent(doc.content || '');
    }
  };

  const generateAISuggestion = () => {
    if (limits.aiSuggestions !== -1 && Math.random() > 0.5) {
      toast({
        title: "AI Suggestion Limit",
        description: "Upgrade to get more AI suggestions this month.",
        variant: "destructive"
      });
      return;
    }

    const suggestions = [
      "Consider developing the relationship between your main character and their mentor figure.",
      "This would be a good place to add some environmental description to ground the reader.",
      "You might want to hint at the larger conflict that's brewing in the background.",
      "Consider adding dialogue here to break up the narrative and reveal character.",
      "This scene could benefit from more sensory details to immerse the reader."
    ];
    
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
    toast({
      title: "AI Writing Suggestion",
      description: suggestion,
    });
  };

  // Auto-save every 30 seconds
  useEffect(() => {
    const autoSave = setInterval(() => {
      if (content && activeDocumentId && content !== (activeDocument?.content || '')) {
        handleSave();
      }
    }, 30000);

    return () => clearInterval(autoSave);
  }, [content, activeDocumentId, activeDocument?.content]);

  if (loading || !project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-transparent border-t-primary mx-auto"></div>
          <p className="text-muted-foreground text-lg">Loading workspace...</p>
          <p className="text-sm text-muted-foreground">Preparing your writing environment</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBackToDashboard}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold">{project.title}</h1>
                <p className="text-sm text-muted-foreground">
                  {project.genre || 'Novel'} • {documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => exportProjectAsTxt(project, documents)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Export as TXT
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportProjectAsMarkdown(project, documents)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Export as Markdown
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportProjectAsRTF(project, documents)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Export as RTF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                  <Zap className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Document Sidebar */}
        <div className="w-64 border-r bg-muted/30 p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Documents</h3>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => createDocument(`Chapter ${documents.length + 1}`, documents.length)}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {documents.map((doc) => (
              <Button
                key={doc.id}
                variant={doc.id === activeDocumentId ? "default" : "ghost"}
                className="w-full justify-start text-left h-auto p-3"
                onClick={() => switchDocument(doc.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{doc.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {(doc.word_count || 0).toLocaleString()} words
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Writing Area */}
        <div className="flex-1 flex flex-col">
          <div className="border-b px-6 py-3 bg-muted/20">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">{activeDocument?.title || 'Untitled'}</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {lastSaved && (
                  <span>Saved {lastSaved.toLocaleTimeString()}</span>
                )}
                <Badge variant="outline">
                  {wordCount.toLocaleString()} words
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex-1 p-6">
            <div className="h-full flex flex-col gap-4">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Begin writing your story here... The AI will assist you as you write."
                className="flex-1 min-h-[500px] text-base leading-relaxed resize-none border focus-visible:ring-1"
                style={{ fontSize: '16px', lineHeight: '1.6' }}
              />
              <AIWritingAssistant
                content={content}
                onSuggestionApply={(suggestion) => setContent(prev => prev + '\n\n' + suggestion)}
                userTier={userTier}
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 border-l bg-muted/30 p-6 space-y-6">
          {/* Progress Stats */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Writing Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Word Count</span>
                  <span className={`font-medium ${isOverLimit ? 'text-destructive' : ''}`}>
                    {totalWords.toLocaleString()} / {targetWords.toLocaleString()}
                  </span>
                </div>
                <Progress value={Math.min(progress, 100)} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.round(progress)}% complete
                </p>
              </div>

              {isOverLimit && (
                <Badge variant="destructive" className="w-full justify-center">
                  Exceeded {userTier} plan limit
                </Badge>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Characters</p>
                  <p className="font-medium">{characterCount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pages</p>
                  <p className="font-medium">{Math.ceil(totalWords / 250)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Paragraphs</p>
                  <p className="font-medium">{content.split('\n\n').filter(p => p.trim()).length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Reading Time</p>
                  <p className="font-medium">{Math.ceil(totalWords / 200)} min</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Voice Tools */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                Voice Tools
              </CardTitle>
            </CardHeader>
            <CardContent>
              <VoiceInterface 
                onTranscription={(text) => {
                  setContent(prev => prev + (prev ? '\n\n' : '') + text);
                }}
                onAudioGenerated={(audioUrl) => {
                  // Play the generated audio
                  const audio = new Audio(audioUrl);
                  audio.play();
                }}
                className="w-full"
              />
            </CardContent>
          </Card>

          {/* Project Stats */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Project Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Documents</span>
                  <span className="font-medium">{documents.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Document</span>
                  <span className="font-medium">{wordCount.toLocaleString()} words</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">
                    {activeDocument ? new Date(activeDocument.updated_at).toLocaleDateString() : 'Never'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WritingWorkspace;
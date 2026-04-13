// Export utilities for different document formats

interface Document {
  id: string;
  title: string;
  content?: string;
  word_count: number;
  order_index: number;
}

interface Project {
  title: string;
  description?: string;
  genre?: string;
  current_word_count: number;
  target_word_count: number;
}

export const exportToText = (project: Project, documents: Document[]) => {
  let content = `${project.title}\n`;
  content += `${'='.repeat(project.title.length)}\n\n`;
  
  if (project.description) {
    content += `${project.description}\n\n`;
  }
  
  if (project.genre) {
    content += `Genre: ${project.genre}\n`;
  }
  
  content += `Word Count: ${project.current_word_count.toLocaleString()}\n\n`;
  content += `${'='.repeat(50)}\n\n`;
  
  documents
    .sort((a, b) => a.order_index - b.order_index)
    .forEach((doc, index) => {
      content += `${doc.title}\n`;
      content += `${'-'.repeat(doc.title.length)}\n\n`;
      content += `${doc.content || ''}\n\n`;
      
      if (index < documents.length - 1) {
        content += `\n${'='.repeat(30)}\n\n`;
      }
    });
  
  return content;
};

export const exportToMarkdown = (project: Project, documents: Document[]) => {
  let content = `# ${project.title}\n\n`;
  
  if (project.description) {
    content += `${project.description}\n\n`;
  }
  
  content += `**Genre:** ${project.genre || 'Not specified'}\n`;
  content += `**Word Count:** ${project.current_word_count.toLocaleString()}\n\n`;
  content += `---\n\n`;
  
  documents
    .sort((a, b) => a.order_index - b.order_index)
    .forEach((doc) => {
      content += `## ${doc.title}\n\n`;
      content += `${doc.content || ''}\n\n`;
    });
  
  return content;
};

export const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportProjectAsTxt = (project: Project, documents: Document[]) => {
  const content = exportToText(project, documents);
  const filename = `${project.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
  downloadFile(content, filename, 'text/plain');
};

export const exportProjectAsMarkdown = (project: Project, documents: Document[]) => {
  const content = exportToMarkdown(project, documents);
  const filename = `${project.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
  downloadFile(content, filename, 'text/markdown');
};

// Simple RTF export (basic formatting)
export const exportToRTF = (project: Project, documents: Document[]) => {
  let rtf = '{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}';
  
  // Title
  rtf += `\\f0\\fs28\\b ${project.title}\\b0\\fs24\\par\\par`;
  
  if (project.description) {
    rtf += `${project.description}\\par\\par`;
  }
  
  rtf += `Genre: ${project.genre || 'Not specified'}\\par`;
  rtf += `Word Count: ${project.current_word_count.toLocaleString()}\\par\\par`;
  
  documents
    .sort((a, b) => a.order_index - b.order_index)
    .forEach((doc) => {
      rtf += `\\fs26\\b ${doc.title}\\b0\\fs24\\par\\par`;
      if (doc.content) {
        // Basic text formatting for RTF
        const formattedContent = doc.content
          .replace(/\n/g, '\\par ')
          .replace(/[{}\\]/g, '\\$&');
        rtf += `${formattedContent}\\par\\par`;
      }
    });
  
  rtf += '}';
  return rtf;
};

export const exportProjectAsRTF = (project: Project, documents: Document[]) => {
  const content = exportToRTF(project, documents);
  const filename = `${project.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.rtf`;
  downloadFile(content, filename, 'application/rtf');
};
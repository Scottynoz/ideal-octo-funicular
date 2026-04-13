import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Eye, Edit } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PresenceUser {
  user_id: string;
  username: string;
  status: 'writing' | 'viewing' | 'idle';
  last_seen: string;
  current_word_count?: number;
}

interface RealtimePresenceProps {
  projectId?: string;
  currentWordCount: number;
  className?: string;
}

const RealtimePresence: React.FC<RealtimePresenceProps> = ({
  projectId = 'general',
  currentWordCount,
  className = ''
}) => {
  const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>([]);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const channel = supabase.channel(`writing-room-${projectId}`);

    // Track your own presence
    const trackPresence = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const userStatus = {
          user_id: user.id,
          username: user.email?.split('@')[0] || 'Anonymous',
          status: 'writing' as const,
          last_seen: new Date().toISOString(),
          current_word_count: currentWordCount
        };

        await channel.track(userStatus);
        setIsOnline(true);
      }
    };

    // Listen for presence changes
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];
        
        Object.keys(state).forEach(key => {
          const presence = state[key];
          if (presence && presence.length > 0) {
            const userData = presence[0];
            if (userData && typeof userData === 'object' && 
                'user_id' in userData && 'username' in userData && 
                'status' in userData && 'last_seen' in userData) {
              users.push(userData as PresenceUser);
            }
          }
        });
        
        setPresenceUsers(users);
      })
      .on('presence', { event: 'join' }, ({ newPresences }) => {
        // Debug logging - can be removed in production
        if (process.env.NODE_ENV === 'development') {
          console.log('User joined:', newPresences);
        }
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }) => {
        // Debug logging - can be removed in production
        if (process.env.NODE_ENV === 'development') {
          console.log('User left:', leftPresences);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await trackPresence();
        }
      });

    return () => {
      channel.untrack();
      channel.unsubscribe();
      setIsOnline(false);
    };
  }, [projectId, currentWordCount]);

  // Update presence when word count changes
  useEffect(() => {
    if (isOnline) {
      const updatePresence = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const channel = supabase.channel(`writing-room-${projectId}`);
          await channel.track({
            user_id: user.id,
            username: user.email?.split('@')[0] || 'Anonymous',
            status: 'writing' as const,
            last_seen: new Date().toISOString(),
            current_word_count: currentWordCount
          });
        }
      };

      updatePresence();
    }
  }, [currentWordCount, projectId, isOnline]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'writing':
        return <Edit className="w-3 h-3" />;
      case 'viewing':
        return <Eye className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'writing':
        return 'bg-green-500';
      case 'viewing':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const totalActiveWriters = presenceUsers.filter(u => u.status === 'writing').length;
  const totalWordCount = presenceUsers.reduce((sum, u) => sum + (u.current_word_count || 0), 0);

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="w-5 h-5" />
          Live Writers ({presenceUsers.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 p-3 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-xl font-bold text-primary">{totalActiveWriters}</div>
            <div className="text-xs text-muted-foreground">Active Writers</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-primary">{totalWordCount.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Total Words</div>
          </div>
        </div>

        {/* User List */}
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {presenceUsers.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4">
              No other writers online
            </div>
          ) : (
            presenceUsers.map((user) => (
              <div key={user.user_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div className="relative">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs">
                      {user.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(user.status)}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{user.username}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {getStatusIcon(user.status)}
                    <span className="capitalize">{user.status}</span>
                    {user.current_word_count && (
                      <span>• {user.current_word_count} words</span>
                    )}
                  </div>
                </div>

                <Badge variant="outline" className="text-xs">
                  {user.status === 'writing' ? 'Writing' : 'Viewing'}
                </Badge>
              </div>
            ))
          )}
        </div>

        {/* Connection Status */}
        <div className="flex items-center gap-2 pt-2 border-t">
          <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-muted-foreground">
            {isOnline ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealtimePresence;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Trophy, 
  Target, 
  Flame, 
  Calendar,
  Award,
  Star,
  Zap,
  BookOpen
} from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

interface GamificationPanelProps {
  wordCount: number;
  sessionTime: number;
  streakDays: number;
  className?: string;
}

const GamificationPanel: React.FC<GamificationPanelProps> = ({
  wordCount,
  sessionTime,
  streakDays,
  className = ''
}) => {
  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: 'first-words',
      title: 'First Steps',
      description: 'Write your first 100 words',
      icon: BookOpen,
      unlocked: false,
      progress: 0,
      maxProgress: 100
    },
    {
      id: 'word-warrior',
      title: 'Word Warrior',
      description: 'Write 1,000 words in a session',
      icon: Zap,
      unlocked: false,
      progress: 0,
      maxProgress: 1000
    },
    {
      id: 'marathon-writer',
      title: 'Marathon Writer',
      description: 'Write for 2 hours straight',
      icon: Target,
      unlocked: false,
      progress: 0,
      maxProgress: 120 // minutes
    },
    {
      id: 'streak-starter',
      title: 'Streak Starter',
      description: 'Write for 3 consecutive days',
      icon: Flame,
      unlocked: false,
      progress: 0,
      maxProgress: 3
    },
    {
      id: 'dedicated-writer',
      title: 'Dedicated Writer',
      description: 'Maintain a 7-day writing streak',
      icon: Calendar,
      unlocked: false,
      progress: 0,
      maxProgress: 7
    },
    {
      id: 'master-scribe',
      title: 'Master Scribe',
      description: 'Write 10,000 total words',
      icon: Award,
      unlocked: false,
      progress: 0,
      maxProgress: 10000
    }
  ]);

  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [nextLevelXp, setNextLevelXp] = useState(100);

  useEffect(() => {
    updateAchievements();
    updateLevel();
  }, [wordCount, sessionTime, streakDays]);

  const updateAchievements = () => {
    setAchievements(prev => prev.map(achievement => {
      let progress = 0;
      let unlocked = achievement.unlocked;

      switch (achievement.id) {
        case 'first-words':
          progress = Math.min(wordCount, achievement.maxProgress!);
          unlocked = wordCount >= 100;
          break;
        case 'word-warrior':
          progress = Math.min(wordCount, achievement.maxProgress!);
          unlocked = wordCount >= 1000;
          break;
        case 'marathon-writer':
          progress = Math.min(sessionTime, achievement.maxProgress!);
          unlocked = sessionTime >= 120;
          break;
        case 'streak-starter':
          progress = Math.min(streakDays, achievement.maxProgress!);
          unlocked = streakDays >= 3;
          break;
        case 'dedicated-writer':
          progress = Math.min(streakDays, achievement.maxProgress!);
          unlocked = streakDays >= 7;
          break;
        case 'master-scribe':
          // This would need to track total words across all sessions
          progress = Math.min(wordCount, achievement.maxProgress!);
          unlocked = wordCount >= 10000;
          break;
      }

      return { ...achievement, progress, unlocked };
    }));
  };

  const updateLevel = () => {
    const totalXp = Math.floor(wordCount / 10) + Math.floor(sessionTime / 5) + (streakDays * 50);
    setXp(totalXp);
    
    const newLevel = Math.floor(totalXp / 100) + 1;
    setLevel(newLevel);
    setNextLevelXp(newLevel * 100);
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const inProgressAchievements = achievements.filter(a => !a.unlocked && a.progress! > 0);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Level and XP */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Star className="w-5 h-5" />
            Writer Level {level}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>{xp} XP</span>
            <span>{nextLevelXp} XP</span>
          </div>
          <Progress value={(xp % 100)} className="h-2" />
          <div className="text-xs text-muted-foreground">
            {nextLevelXp - xp} XP to next level
          </div>
        </CardContent>
      </Card>

      {/* Current Stats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trophy className="w-5 h-5" />
            Session Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-primary">{wordCount}</div>
            <div className="text-xs text-muted-foreground">Words</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">{sessionTime}</div>
            <div className="text-xs text-muted-foreground">Minutes</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">{streakDays}</div>
            <div className="text-xs text-muted-foreground">Day Streak</div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="w-5 h-5" />
            Achievements ({unlockedAchievements.length}/{achievements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Recently Unlocked */}
          {unlockedAchievements.slice(0, 2).map((achievement) => (
            <div key={achievement.id} className="flex items-center gap-3 p-2 bg-primary/10 rounded-lg">
              <achievement.icon className="w-6 h-6 text-primary" />
              <div className="flex-1">
                <div className="font-medium text-sm">{achievement.title}</div>
                <div className="text-xs text-muted-foreground">{achievement.description}</div>
              </div>
              <Badge variant="default" className="text-xs">Unlocked!</Badge>
            </div>
          ))}

          {/* In Progress */}
          {inProgressAchievements.slice(0, 2).map((achievement) => (
            <div key={achievement.id} className="flex items-center gap-3 p-2 border rounded-lg">
              <achievement.icon className="w-6 h-6 text-muted-foreground" />
              <div className="flex-1 space-y-1">
                <div className="font-medium text-sm">{achievement.title}</div>
                <div className="text-xs text-muted-foreground">{achievement.description}</div>
                <Progress 
                  value={(achievement.progress! / achievement.maxProgress!) * 100} 
                  className="h-1"
                />
                <div className="text-xs text-muted-foreground">
                  {achievement.progress}/{achievement.maxProgress}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default GamificationPanel;
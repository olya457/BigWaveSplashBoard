export type PlayerDTO = { id: string; name: string; avatarUri?: string; score?: number };

export type TrophyKey = 'green' | 'gold' | 'reel' | 'box';

export type AwardItem = {
  id: string;
  title: string;
  subtitle: string;
  unlockedAt: number;
  iconKey: TrophyKey;
};

export type RootStackParamList = {
  Loader: undefined;
  Onboarding: undefined;
  Home: undefined;
  StartGame: undefined;
  LoaderTask:
    | {
        message?: string;
        next?: keyof RootStackParamList;
        nextParams?: any;
      }
    | undefined;

  GamePlay: { players: PlayerDTO[] };
  Result: { sessionId: string; players: PlayerDTO[] };

  Award:
    | {
        sessionId?: string;
        players?: PlayerDTO[];
        awards?: AwardItem[];
      }
    | undefined;

  Leaderboard: undefined;
  Settings: undefined;
};

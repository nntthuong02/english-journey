import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { ParentGateGuard } from './ParentGateGuard';
import { PracticeRoute } from './PracticeRoute';
import { ProfileSelectScreen } from '../features/S00/ProfileSelectScreen';
import { MapScreen } from '../features/S01/MapScreen';
import { TopicScreen } from '../features/S02/TopicScreen';
import { FlashcardScreen } from '../features/S03/FlashcardScreen';
import { SessionDoneScreen } from '../features/S06/SessionDoneScreen';
import { ReviewScreen } from '../features/S07/ReviewScreen';
import { StickersScreen } from '../features/S08/StickersScreen';
import { ParentGateScreen } from '../features/S09/ParentGateScreen';
import { ParentOverviewScreen } from '../features/S10/ParentOverviewScreen';
import { ParentSettingsScreen } from '../features/S11/ParentSettingsScreen';
import { DialogScreen } from '../features/S13/DialogScreen';
import { StoryReaderScreen } from '../features/S14/StoryReaderScreen';
import { StoryQuizScreen } from '../features/S15/StoryQuizScreen';
import { PictureMapScreen } from '../features/S16/PictureMapScreen';
import { MindMapScreen } from '../features/S17/MindMapScreen';
import { RetellScreen } from '../features/S18/RetellScreen';
import { PhonicsScreen } from '../features/S19/PhonicsScreen';
import { GamesScreen } from '../features/S20/GamesScreen';
import { MissionsScreen } from '../features/S21/MissionsScreen';
import { PetScreen } from '../features/S22/PetScreen';
import { IoeHubScreen } from '../features/S23/IoeHubScreen';
import { IoePracticeScreen } from '../features/S24/IoePracticeScreen';
import { IoeExamScreen } from '../features/S25/IoeExamScreen';
import { IoeResultScreen } from '../features/S26/IoeResultScreen';
import { IoeMistakesScreen } from '../features/S27/IoeMistakesScreen';
import { IoeKeyboardScreen } from '../features/S28/IoeKeyboardScreen';
import { ShadowingScreen } from '../features/S29/ShadowingScreen';
import { VideoLibraryScreen } from '../features/S30/VideoLibraryScreen';
import { ParentAddVideoScreen } from '../features/S31/ParentAddVideoScreen';
import { ShowAndTellScreen } from '../features/S32/ShowAndTellScreen';
import { StageScreen } from '../features/S33/StageScreen';
import { DevComponentsPage } from '../features/DevComponents/DevComponentsPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <ProfileSelectScreen /> },
      { path: 'map', element: <MapScreen /> },
      { path: 'topic/:topicId', element: <TopicScreen /> },
      { path: 'topic/:topicId/cards', element: <FlashcardScreen /> },
      { path: 'practice/:sessionId', element: <PracticeRoute /> },
      { path: 'practice/:sessionId/done', element: <SessionDoneScreen /> },
      { path: 'review', element: <ReviewScreen /> },
      { path: 'stickers', element: <StickersScreen /> },
      { path: 'dialog', element: <DialogScreen /> },
      { path: 'dialog/:id', element: <DialogScreen /> },
      { path: 'story', element: <StoryReaderScreen /> },
      { path: 'story/:id', element: <StoryReaderScreen /> },
      { path: 'story/:id/quiz', element: <StoryQuizScreen /> },
      { path: 'story/:id/picture-map', element: <PictureMapScreen /> },
      { path: 'story/:id/mind-map', element: <MindMapScreen /> },
      { path: 'story/:id/retell', element: <RetellScreen /> },
      { path: 'phonics', element: <PhonicsScreen /> },
      { path: 'phonics/:pack', element: <PhonicsScreen /> },
      { path: 'games', element: <GamesScreen /> },
      { path: 'games/:gameId', element: <GamesScreen /> },
      { path: 'missions', element: <MissionsScreen /> },
      { path: 'pet', element: <PetScreen /> },
      { path: 'ioe', element: <IoeHubScreen /> },
      { path: 'ioe/practice', element: <IoePracticeScreen /> },
      { path: 'ioe/exam', element: <IoeExamScreen /> },
      { path: 'ioe/exam/:id', element: <IoeExamScreen /> },
      { path: 'ioe/exam/:id/result', element: <IoeResultScreen /> },
      { path: 'ioe/mistakes', element: <IoeMistakesScreen /> },
      { path: 'ioe/keyboard', element: <IoeKeyboardScreen /> },
      { path: 'video', element: <ShadowingScreen /> },
      { path: 'video/:id', element: <ShadowingScreen /> },
      { path: 'videos', element: <VideoLibraryScreen /> },
      { path: 'show-and-tell', element: <ShowAndTellScreen /> },
      { path: 'show-and-tell/:topic', element: <ShowAndTellScreen /> },
      { path: 'stage', element: <StageScreen /> },
      { path: 'parent/gate', element: <ParentGateScreen /> },
      {
        element: <ParentGateGuard />,
        children: [
          { path: 'parent', element: <ParentOverviewScreen /> },
          { path: 'parent/settings', element: <ParentSettingsScreen /> },
          { path: 'parent/videos/new', element: <ParentAddVideoScreen /> },
        ],
      },
      { path: 'dev/components', element: <DevComponentsPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});

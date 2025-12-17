import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { View } from 'react-native';

import { texts, consts } from '../config';
import { useHomeRefresh, useStaticContent } from '../hooks';
import { SettingsContext } from '../SettingsProvider';
import { ScreenName } from '../types';

import { Button } from './Button';
import { Wrapper } from './Wrapper';
import { QUERY_TYPES } from '../queries';

type TButton = {
  params?: any;
  routeName: ScreenName;
  title: string;
};

export const HomeButtons = ({ publicJsonFile }: { publicJsonFile: string }) => {
  const navigation = useNavigation();
  const { globalSettings } = useContext(SettingsContext);

  const { data, loading, refetch } = useStaticContent<TButton[]>({
    refreshTimeKey: `publicJsonFile-${publicJsonFile}`,
    name: publicJsonFile,
    type: 'json'
  });

  useHomeRefresh(refetch);

  console.log('HomeButtons - loading:', loading, 'data:', data);

  // Temporairement supprimé pour debug
  // if (loading) return null;

  const { sections = {} } = globalSettings;
  const { headlineButtons = texts.homeTitles.buttons } = sections;

  // Fallback: only a single News button
  const fallbackButtons = [
    {
      title: texts.homeButtons.news,
      routeName: 'Index' as any,
      params: {
        title: texts.homeCategoriesNews.categoryTitle,
        titleDetail: texts.homeCategoriesNews.categoryTitleDetail,
        query: QUERY_TYPES.NEWS_ITEMS,
        queryVariables: { limit: 15 },
        rootRouteName: consts.ROOT_ROUTE_NAMES.NEWS_ITEMS
      }
    }
  ];

  const buttonsToShow = data && data.length > 0 ? data : fallbackButtons;

  // Normalize and filter to only news-related buttons
  const filteredButtons = buttonsToShow
    .map((b) => {
      if (b.routeName === 'NewsItems' || b.query === QUERY_TYPES.NEWS_ITEMS) {
        return {
          title: b.title ?? texts.homeButtons.news,
          routeName: 'Index',
          params: {
            title: b.params?.title ?? texts.homeCategoriesNews.categoryTitle,
            titleDetail: b.params?.titleDetail ?? texts.homeCategoriesNews.categoryTitleDetail,
            query: QUERY_TYPES.NEWS_ITEMS,
            queryVariables: b.params?.queryVariables ?? { limit: 15 },
            rootRouteName: consts.ROOT_ROUTE_NAMES.NEWS_ITEMS
          }
        } as any;
      }

      if (b.routeName === 'Index' || (b.params && b.params.query === QUERY_TYPES.NEWS_ITEMS)) {
        return {
          title: b.title ?? texts.homeButtons.news,
          routeName: 'Index',
          params: { ...(b.params ?? {}), query: QUERY_TYPES.NEWS_ITEMS }
        } as any;
      }

      return null;
    })
    .filter(Boolean) as Array<{ title: string; routeName: string; params?: any }>;

  if (!filteredButtons || filteredButtons.length === 0) return null;

  return (
    <View>
      <Wrapper>
        {filteredButtons.map((item, index) => (
          <Button
            key={`${item.title}-${index}`}
            onPress={() => navigation.navigate(item.routeName, item.params)}
            title={item.title}
          />
        ))}
      </Wrapper>
    </View>
  );
};

import { useNavigation } from '@react-navigation/core';
import React, { useCallback, useContext, useRef, useEffect } from 'react';
import { useQuery } from 'react-apollo';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { consts, normalize, texts } from '../../config';
import { graphqlFetchPolicy, normalizeStyleValues } from '../../helpers';
import { useHomeRefresh } from '../../hooks';
import { NetworkContext } from '../../NetworkProvider';
import { getQuery, QUERY_TYPES } from '../../queries';
import { WidgetProps } from '../../types';
import { Image } from '../Image';
import { BoldText, RegularText } from '../Text';
import { WrapperRow, WrapperVertical } from '../Wrapper';

const { POLL_INTERVALS } = consts;

export const WeatherWidget = ({ text, widgetStyle }: WidgetProps) => {
  const navigation = useNavigation();
  const { isConnected, isMainserverUp } = useContext(NetworkContext);
  const fetchPolicy = graphqlFetchPolicy({ isConnected, isMainserverUp });
  const queryVariables =
    fetchPolicy === 'network-only'
      ? { fetchPolicy, pollInterval: POLL_INTERVALS.WEATHER }
      : { fetchPolicy };
  const { data, refetch } = useQuery(getQuery(QUERY_TYPES.WEATHER_MAP_CURRENT), queryVariables);

  // defensively read GraphQL response to avoid crashes when partial data is returned
  const current = (data && data.weatherMap && data.weatherMap.current) || {};
  const firstWeather = (current.weather && current.weather[0]) || null;
  const icon = (firstWeather && firstWeather.icon) || '02d';
  const description = (firstWeather && firstWeather.description) || undefined;
  const temperature = typeof current.temp === 'number' ? current.temp : undefined;

  const onPress = useCallback(
    () => navigation?.navigate('Weather', { title: text ?? texts.screenTitles.weather }),
    [navigation, text]
  );

  const { fontStyle, iconStyle, widgetStyle: customWidgetStyle } = widgetStyle || {};

  const normalizedFontStyle = normalizeStyleValues(fontStyle);
  const normalizedIconStyle = normalizeStyleValues(iconStyle);
  const normalizedWidgetStyle = normalizeStyleValues(customWidgetStyle);

  // Ensure we only call refetch while this component is mounted to avoid
  // triggering state updates on unmounted components.
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const safeRefetch = useCallback(() => {
    if (!mountedRef.current) return;
    try {
      refetch && refetch();
    } catch (e) {
      // ignore
    }
  }, [refetch]);

  useHomeRefresh(safeRefetch);

  return (
    <TouchableOpacity onPress={onPress} style={[styles.widget, normalizedWidgetStyle]}>
      <WrapperVertical>
        <WrapperRow center>
          <View style={[styles.iconContainer, normalizedIconStyle]}>
            <Image
              source={{
                uri: `https://openweathermap.org/img/wn/${icon}@2x.png`,
                captionText: description
              }}
              childrenContainerStyle={styles.icon}
              resizeMode="contain"
            />
          </View>
          <View>
            <BoldText primary big>
              {typeof temperature === 'number' ? temperature.toFixed(0) : '—'}°C
            </BoldText>
            <RegularText primary small style={normalizedFontStyle}>
              {text ?? texts.widgets.weather}
            </RegularText>
          </View>
        </WrapperRow>
      </WrapperVertical>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1,
    width: normalize(44)
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  widget: {
    alignItems: 'center'
  }
});

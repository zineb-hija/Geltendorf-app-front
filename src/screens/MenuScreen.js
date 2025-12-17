import PropTypes from 'prop-types';
import React from 'react';
import { SafeAreaView, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Icon, normalize, texts, colors } from '../config';
import { VersionNumber } from '../components/VersionNumber';

const MENU_SECTIONS = [
  {
    title: texts.homeTitles.about,
    data: [
      { key: 'hinweisgeber', label: 'Hinweisgeber', route: 'WhistleblowForm', icon: Icon.AlertHexagonFilled },
      { key: 'feedback', label: texts.feedbackLink, route: 'Feedback', icon: Icon.Mail },
      { key: 'consul', label: 'Consul', route: 'ConsulHomeScreen', icon: Icon.Pen },
      { key: 'oparl', label: 'oParl', route: 'OParlOverview', icon: Icon.OParlCalendar },
      { key: 'impressum', label: 'Impressum', route: 'About', icon: Icon.Info },
      { key: 'uber', label: texts.homeTitles.about, route: 'About', icon: Icon.About }
    ]
  },
  {
    title: texts.settingsTitles.listLayouts?.list || 'Einstellungen',
    data: [{ key: 'settings', label: texts.screenTitles.appSettings || 'App-Einstellungen', route: 'Settings', icon: Icon.Settings }]
  }
];

export const MenuScreen = ({ navigation }) => {
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate(item.route)}
      accessibilityRole="button"
    >
      <View style={styles.row}>
        {item.icon ? <item.icon color={colors.primary} /> : null}
        <View style={styles.textWrap}>
          <Text style={styles.title}>{item.label}</Text>
        </View>
        <Icon.ArrowRight2 color={colors.placeholder} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <SectionList
        sections={MENU_SECTIONS}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        ListFooterComponent={<VersionNumber />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  sectionHeader: {
    paddingTop: normalize(12),
    paddingHorizontal: normalize(16),
    color: colors.primary,
    fontWeight: '700'
  },
  item: {
    paddingVertical: normalize(14),
    paddingHorizontal: normalize(16),
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  textWrap: { flex: 1, marginLeft: normalize(12) },
  title: { fontSize: normalize(16), color: colors.text }
});

MenuScreen.propTypes = {
  navigation: PropTypes.object.isRequired
};

export default MenuScreen;

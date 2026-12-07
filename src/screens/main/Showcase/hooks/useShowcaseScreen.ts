import { useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { useState } from 'react';

/**
 * Everything ShowcaseScreen needs. The samples are live enough to try: the search field types and
 * clears, and the sample card's heart toggles. Nothing here touches the favorites store or the network.
 */
export function useShowcaseScreen() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [isSampleFavorite, setIsSampleFavorite] = useState(true);
  return {
    searchText,
    isSampleFavorite,
    handleOpenDrawer: () => navigation.dispatch(DrawerActions.openDrawer()),
    handleChangeSearch: setSearchText,
    handleToggleSampleFavorite: () => setIsSampleFavorite((value) => !value),
    /** For sample buttons: they show the press, and do nothing else. */
    handleSamplePress: () => {},
  };
}

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Linking, NativeModules, Platform, StatusBar} from 'react-native';
import {Notifications} from 'react-native-notifications';
import {WebView} from 'react-native-webview';
import {getVersion, getBuildNumber} from 'react-native-device-info';

const {StatusBarManager} = NativeModules;

const CODE_ENV = Config.CODE_ENV || 'production';
const URLS = {
  local: 'http://localhost:3000',
  dev: 'https://dev.codedorian.com',
  staging: 'https://staging.codedorian.com',
  production: 'https://codedorian.com',
};
const CODE_URL = Config.CODE_URL || URLS[CODE_ENV] || URLS.production;
const CODE_HOST = new URL(CODE_URL).host;
const VERSION = getVersion();
const BUILD_NUMBER = getBuildNumber();
const PLATFORM = Platform.OS;

const App = () => {
  const webViewRef = useRef();
  const [statusBarHeight, setStatusBarHeight] = useState(0);
  const [tokens, setTokens] = useState([]);
  const [deviceToken, setDeviceToken] = useState(null);

  const get = async key => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value == null ? null : JSON.parse(value);
    } catch {
      return null;
    }
  };

  const set = async (key, value) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {}
  };

  const postJSON = useCallback(data => {
    webViewRef.current?.postMessage(JSON.stringify(data));
  }, []);

  const update = useCallback(() => {
    postJSON({
      buildNumber: BUILD_NUMBER,
      config: Config,
      device: deviceToken && {token: deviceToken, platform: PLATFORM},
      statusBarHeight,
      tokens,
      version: VERSION,
    });
  }, [deviceToken, postJSON, statusBarHeight, tokens]);

  const onMessage = useCallback(async event => {
    let data;

    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }

    if ('tokens' in data) {
      await set('tokens', data.tokens);
      setTokens(data.tokens);
    }
  }, []);

  const onShouldStartLoadWithRequest = useCallback(request => {
    let host;

    try {
      host = request.url && new URL(request.url).host;
    } catch {
      return true;
    }

    if (host && host !== CODE_HOST) {
      Linking.openURL(request.url);
      return false;
    } else {
      return true;
    }
  }, []);

  useEffect(() => {
    const gets = async () => {
      setTokens((await get('tokens')) || []);
      setDeviceToken(await get('deviceToken'));
    };

    gets();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'ios' && StatusBarManager?.getHeight) {
      StatusBarManager.getHeight(({height}) => setStatusBarHeight(height));
    } else {
      setStatusBarHeight(StatusBar.currentHeight || 0);
    }
  }, []);

  useEffect(() => {
    Notifications.registerRemoteNotifications();

    const registration =
      Notifications.events().registerRemoteNotificationsRegistered(
        async event => {
          await set('deviceToken', event.deviceToken);
          setDeviceToken(event.deviceToken);
        },
      );

    return () => registration?.remove?.();
  }, []);

  useEffect(() => {
    update();
  }, [update]);

  return (
    <WebView
      onMessage={onMessage}
      ref={webViewRef}
      source={{uri: CODE_URL}}
      onLoadStart={update}
      onLoad={update}
      onLoadEnd={update}
      onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
    />
  );
};

export default App;

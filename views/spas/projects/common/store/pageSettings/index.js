/* eslint-disable */
import Vue from 'vue';
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';
const DEBOUNCE_PERIOD = 400;

const state = {
  properties: {},
  urls: JSON.parse(window.urls),
  saveRequest: undefined,
  themeColor: {}
};

const initialStateCopy = JSON.parse(JSON.stringify(state));

export default {
  state,
  getters: {
    showInstructions(state) {
      return state.properties.showInstructions;
    },
    showSettings(state) {
      return state.properties.showSettings;
    },
    showPercentages(state) {
      return state.properties.showPercentages;
    },
    hideResults(state) {
      return state.properties.hideResults;
    },
    showAudience(state) {
      return state.properties.showAudience;
    },
    barColor(state) {
      return state.properties.barColor;
    },
    chartColor(state) {
      return state.properties.chartColor;
    },
    qaTheme(state) {
      return state.properties.qaTheme;
    },
    wordCloudTheme(state) {
      return state.properties.wordCloudTheme;
    },
    backgroundColor(state) {
      return state.properties.backgroundColor;
    },
    fontFamily(state) {
      return state.properties.fontFamily;
    },
    fontColor(state) {
      return state.properties.fontColor;
    },
    darkMode(state) {
      return state.properties.darkMode;
    },
    wcThemeColorCode(state) {
      return state.properties.wcThemeColorCode;
    },
    qaThemeColorCode(state) {
      return state.properties.qaThemeColorCode;
    },
    chartThemeColorCode(state) {
      return state.properties.chartThemeColorCode;
    }
  },
  mutations: {
    setProperties(state, properties) {
      state.properties = properties || {};
    },
    toggleProperty(state, key) {
      Vue.set(state.properties, key, !state.properties[key]);
    },
    setProperty(state, { key, value }) {
      Vue.set(state.properties, key, value);
    },
    setThemeColor(state) {
      const themes = {
        'orange': '#FDC734',
        'pink': '#F6BBD4',
        'dark-pink': '#F28C93',
        'green': '#50C895',
        'purple': '#9B5AE5'
      };
      state.properties.wcThemeColorCode = state.properties.wordCloudTheme && themes[state.properties.wordCloudTheme];
      state.properties.qaThemeColorCode = state.properties.qaTheme && themes[state.properties.qaTheme];
      state.properties.chartThemeColorCode = state.properties.chartColor && themes[state.properties.chartColor];
    }
  },
  actions: {
    togglePageSetting({ commit, dispatch }, key) {
      commit('toggleProperty', key);
      dispatch('save');
    },
    setPageSetting({ commit, dispatch }, { key, value }) {
      commit('setProperty', {
        key,
        value
      });
      dispatch('save');
    },
    async loadPageSettings({ state, commit, getters }) {
      try {
        const {
          data: propertiesString
        } = await axios.get(
          `${state.urls.pageSettings}?id=${getters['poll/pollId']}`,
          {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        );
        commit('setProperties', JSON.parse(propertiesString));
        commit('setThemeColor');
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'GET_PAGE_SETTINGS',
          statusCode: 401
        });
      }
    },
    save({ state, getters }) {
      if (this.saveRequest) {
        clearTimeout(this.saveRequest);
      }
      this.saveRequest = setTimeout(async () =>
        await axios.post(
          `${state.urls.pageSettings}?id=${getters['poll/pollId']}`,
          {
            settings: state.properties
          },
          {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }
        ), DEBOUNCE_PERIOD
      );
    },
    resetStateData({ state }) {
      state = Object.assign(state, JSON.parse(JSON.stringify(initialStateCopy)));
    }
  },
  modules: {
  }
};

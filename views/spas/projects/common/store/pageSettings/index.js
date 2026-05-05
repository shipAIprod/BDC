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
  themeColor: {},
  embedded: false,
  loaded: false,
  permissions: window.permissions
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
    },
    isEmbedded(state) {
      return state.embedded;
    },
    isLoaded(state) {
      return state.loaded;
    },
    vizualizationType(state) {
      return state.properties.chartType || 'bar';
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
    },
    setEmbedded(state, value) {
      state.embedded = value;
    },
    setLoaded(state, value) {
      state.loaded = value;
    },
    setVizualizationType(state, value) {
      state.properties.chartType = value;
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
        commit('setEmbedded', !!utils.embedCode());
        const {
          data: propertiesString
        } = utils.embedCode() ?
          await axios.get(`${state.urls.pageSettings}?id=${getters['poll/pollId']}&eId=${utils.embedCode()}`) :
          await axios.get(`${state.urls.pageSettings}?id=${getters['poll/pollId']}`, {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          });
        const properties = JSON.parse(propertiesString || '{}');
        commit('setProperties', properties);

        if (properties.backgroundImage) {
          commit('poll/setPresentationBackground', properties.backgroundImage, { root: true });
        } else {
          commit('poll/setPresentationBackground', null, { root: true });
        }

        if (properties.logo) {
          commit('setLogo', properties.logo, { root: true });
        }

        typeof state.properties.showInstructions === 'undefined' &&
        commit('setProperty', { key: 'showInstructions', value: true }); // show instruction by default
        commit('setThemeColor');
        if (!state.properties.chartType) {
          commit('setProperty', { key: 'chartType', value: 'bar' });
        }
      } catch (e) {
        throw new BallotError({
          message: e,
          id: 'GET_PAGE_SETTINGS',
          statusCode: 401
        });
      }
    },
    save({ state, getters }) {
      if (!state.permissions.canStartStopPolls) return;
      if (this.saveRequest) {
        clearTimeout(this.saveRequest);
      }
      this.saveRequest = setTimeout(async () =>
        utils.embedCode() ?
          await axios.post(
          `${state.urls.pageSettings}?id=${getters['poll/pollId']}&eId=${utils.embedCode()}`, {
            settings: state.properties
          }) :
          await axios.post(`${state.urls.pageSettings}?id=${getters['poll/pollId']}`, {
            settings: state.properties
          }, {
            headers: {
              Authorization: `Bearer ${utils.token()}`
            }
          }),
      );
    },
    resetStateData({ state }) {
      state = Object.assign(state, JSON.parse(JSON.stringify(initialStateCopy)));
    }
  },
  modules: {
  }
};

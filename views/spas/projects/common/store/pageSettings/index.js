/* eslint-disable */
import Vue from 'vue';
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';
const DEBOUNCE_PERIOD = 400;

export default {
  state: {
    properties: {},
    urls: JSON.parse(window.urls),
    saveRequest: undefined
  },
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
    barColor(state) {
      return state.properties.barColor;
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
    }
  },
  modules: {
  }
};

/* eslint-disable */
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';

export default {
  state: {
    properties: {},
    urls: JSON.parse(window.urls),
    showSettings: false, // @todo: merge these with the properties obj
    showPercentages: false,
    showInstructions: false
  },
  getters: {
  },
  mutations: {
    setProperties(state, properties) {
      state.properties = properties;
    },
    toggleShowSettings(state) {
      state.showSettings = !state.showSettings;
    },
    toggleShowPercentages(state) {
      state.showPercentages = !state.showPercentages;
    },
    toggleShowInstructions(state) {
      state.showInstructions = !state.showInstructions;
    }
  },
  actions: {
    async getPageSettings({ state, commit, getters }) {
      try {
        const {
          data: propertiesString
        } = await axios.get(
          `${state.urls.pageSettings}?id=${getters.pollId}`,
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
    }
  },
  modules: {
  }
};
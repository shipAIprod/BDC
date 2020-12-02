/* eslint-disable */
import axios from 'axios';
import BallotError from '../../classes/BallotError';
import utils from '../../utils';

export default {
  state: {
    properties: {},
    urls: JSON.parse(window.urls)
  },
  getters: {
  },
  mutations: {
    setProperties(state, properties) {
      state.properties = properties;
    }
  },
  actions: {
    async getPageSettings({ state, commit, rootGetters }) {
      try {
        const {
          data: propertiesString
        } = await axios.get(
          `${state.urls.pageSettings}?id=${rootGetters.poll.pollId}`,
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
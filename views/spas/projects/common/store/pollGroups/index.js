/* eslint-disable */
import Vue from 'vue';
import axios from 'axios';
import testPollGroups from '../../../play/test/pollGroups.json';

export default {
  state: {
    testMode: true,
    pollGroups: []
  },
  getters: {
  },
  mutations: {
    setPollGroups(state, pollGroups) {
      state.pollGroups = pollGroups || [];
    }
  },
  actions: {
    async getPollGroups({ state, commit }) {
      // const { data } = await axios.get(`${process.env.VUE_APP_API_URL}/s/pollGroups/${state.accountName}/data`);
      commit('setPollGroups', data);
    }
  },
  modules: {
  }
};

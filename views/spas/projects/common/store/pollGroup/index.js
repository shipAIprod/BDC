export default {
  namespaced: true,
  state: {
    pollGroupId: null,
    badgeImage: null,
    groupArticles: true,
    groupResults: false,
    label: null,
    pollIds: [],
    pollsWithCustomStyling: [],
    timingContext: null,
    userId: null,
    activePollIdIndex: -1,
    loading: false
  },
  getters: {
    pollGroupModeActive: (state) => {
      return state.activePollIdIndex !== -1;
    },
    hasNextPoll: (state) => {
      return !!state.pollIds[state.activePollIdIndex + 1];
    },
    isLoading: (state) => {
      return state.loading;
    }
  },
  mutations: {
    setPollGroup(state, { 
      pollGroupId,
      badgeImage, 
      groupArticles,
      groupResults,
      label,
      pollIds,
      pollsWithCustomStyling,
      timingContext,
      userId 
    }) {
      state.pollGroupId = pollGroupId;
      state.badgeImage = badgeImage;
      state.groupArticles = groupArticles;
      state.groupResults = groupResults;
      state.label = label;
      state.pollIds = pollIds;
      state.pollsWithCustomStyling = pollsWithCustomStyling;
      state.timingContext = timingContext;
      state.userId = userId;
    },
    setActivePollIndex(state, index) {
      state.activePollIdIndex = index;
    }
  },
  actions: {
    async nextPoll({ state, commit, dispatch }) {
      state.loading = true;
      commit('setActivePollIndex', state.activePollIdIndex + 1);
      await dispatch('poll/initPoll', state.pollIds[state.activePollIdIndex], { root: true });
      state.loading = false;
    },
    reset({ commit }) {
      commit('setActivePollIndex', -1);
    }
  },
  modules: {
  }
};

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
    activePollIdIndex: -1
  },
  getters: {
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
      commit('setActivePollIndex', state.setActivePollIndex + 1);
      dispatch('poll/initPoll', state.pollIds[state.setActivePollIndex], { root: true });
    }
  },
  modules: {
  }
};

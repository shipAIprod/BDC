export default {
  namespaced: true,
  state: {
    pollGroupId: null,
    badgeImage: null,
    groupArticles: true,
    groupResults: false,
    label: null,
    brandingName: null,
    pollIds: [],
    pollsWithCustomStyling: [],
    timingContext: null,
    userId: null,
    activePollIdIndex: -1,
    nextPollLoading: false,
    showCongrats: false
  },
  getters: {
    pollGroupModeActive: (state) => {
      return state.activePollIdIndex !== -1;
    },
    hasNextPoll: (state) => {
      return !!state.pollIds[state.activePollIdIndex + 1];
    },
    isNextPollLoading: (state) => {
      return state.nextPollLoading;
    }
  },
  mutations: {
    setPollGroup(state, { 
      pollGroupId,
      badgeImage, 
      groupArticles,
      groupResults,
      label,
      brandingName,
      pollIds,
      pollsWithCustomStyling,
      timingContext,
      showCongrats,
      userId 
    }) {
      state.pollGroupId = pollGroupId;
      state.badgeImage = badgeImage;
      state.groupArticles = groupArticles;
      state.groupResults = groupResults;
      state.label = label;
      state.brandingName = brandingName;
      state.pollIds = pollIds;
      state.pollsWithCustomStyling = pollsWithCustomStyling;
      state.timingContext = timingContext;
      state.showCongrats = showCongrats;
      state.userId = userId;
    },
    setActivePollIndex(state, index) {
      state.activePollIdIndex = index;
    },
    setBrandingName(state, brandingName) {
      state.brandingName = brandingName;
    }
  },
  actions: {
    async nextPoll({ state, commit, dispatch }) {
      state.nextPollLoading = true;
      commit('setActivePollIndex', state.activePollIdIndex + 1);
      await dispatch('poll/initPoll', state.pollIds[state.activePollIdIndex], { root: true });
      state.nextPollLoading = false;
    },
    reset({ commit }) {
      commit('setActivePollIndex', -1);
    },
    setBrandingName({ commit }, brandingName) {
      commit('setBrandingName', brandingName);
    }
  },
  modules: {
  }
};

import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    headerImage: 'https://placehold.it/320x180/ ',
    question: 'Aliquam maximus, purus vel scelerisque hendrerit, turpis lacus bibendum lorem, non elementum lacus risus eget ligula?'
  },
  mutations: {
    setHeaderImage (state, headerImage) {
      state.headerImage = headerImage;
    },
    setQuestion (state, question) {
      state.question = question;
    }
  },
  actions: {
  },
  modules: {
  }
})

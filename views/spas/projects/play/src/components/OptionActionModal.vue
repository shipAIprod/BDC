<template>
  <Modal v-if="showOptionModal" @close="close()">
    <template v-slot:body>
      {{optionActionText}}
    </template>
  </Modal>
</template>

<script>
import Modal from './Modal';
import {
  mapState,
  mapMutations
} from 'vuex';

export default {
  name: 'OptionActionModal',
  components: {
    Modal
  },
  computed: {
    ...mapState('poll', [
      'showOptionModal',
      'optionActionText'
    ])
  },
  methods: {
    ...mapMutations('poll', [
      'setOptionActionText'
    ]),
    close() {
      this.setOptionActionText('');
    }
  }
}
</script>

<style scoped lang="scss">
.modal-container {
  background-color: white;
  border-radius: 8px;
  color: black;
}
</style>

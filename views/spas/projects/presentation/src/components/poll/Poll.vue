<template>
    <div class="ex-poll">
        <div class="ex-poll-head">
          <h2>{{ title }}</h2>
        </div>
        <template v-for="(poll, index) in pollData">
          <poll-answer :key="index" :index="index + 1" :title="poll.title" :votes="poll.votes" :totalVotes="poll.totalVotes" />
        </template>
    </div>
</template>

<script>

import PollAnswer from "../poll-answer/Poll-answer"

export default {
  name: 'poll',
  props: {
        title: {
            type: String,
            default: 'This is a poll title'
        },
        pollData: {
            type: Array
        },
  },
  components: { PollAnswer }
}
</script>

<style scoped lang="scss">
.ex-poll {
  padding: $poll-padding;
}
.ex-poll-head {
  padding-bottom: 40px;
  h2 {
    font-weight: 600;
    font-size: 1.8rem;
  }
}
</style>

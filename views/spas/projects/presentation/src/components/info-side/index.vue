<template>
    <!-- Side info -->
    <div class="ex-info">
        <h3 v-if="smsEnabled">Text your <br/>vote to <br/><strong>{{formattedPhoneNumber}}</strong></h3>
        <div class="ex-code" v-if="smsEnabled && WEBVotingEnabled && false">
            <img src="@/assets/img/qr.jpg" alt="QR">
        </div>
       <h3 v-if="WEBVotingEnabled">
         {{joinAt}}<br/><strong>swiftpolling.com</strong><span class="badge">#{{eventCode}}</span>
       </h3>
        <!-- @todo: Add here user logo -->
        <div class="ex-code" v-if="logo">
          <img :src="logo" alt="User Logo">
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'info-slide',
  computed: {
    ...mapState({
      logo: (state) => state.user.logo,
      formattedPhoneNumber: (state) => state.user.formattedPhoneNumber,
      eventCode: (state) => state.user.eventCode,
      smsEnabled: (state) => state.poll.smsEnabled,
      WEBVotingEnabled: (state) => state.poll.WEBVotingEnabled
    }),
    joinAt() {
      return this.smsEnabled ? 'or join at' : 'Join at';
    }
  }
}
</script>

<style scoped lang="scss">
.ex-info {
  text-align: center;
  strong {
    font-weight: 600;
  }
  h3 {
    font-size: 1.7rem;
    line-height: 1.3em;
  }
  .badge {
    background-color: $main;
    color: #fff;
    font-size: 1.4rem;
    position: relative;
    top: 4px;
    display: inline-table;
    padding: 8px 12px;
    border-radius: 4px;
    line-height: 1em;
  }
}
.ex-code {
  margin: 40px auto;
  img {
    width: 100%;
    max-width: 150px;
    height: auto;
  }
}
</style>

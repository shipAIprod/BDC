<template>
  <!-- Side info -->
  <div class="ex-info" :class="{ 'ppt-host': isPowerPointView }">
    <h3 v-if="smsEnabled">Text your <br/>vote to <br/><strong>{{formattedPhoneNumber}}</strong></h3>
    <h5 v-if="smsEnabled">Participating in our SMS voting opts you into receiving SMS messages, allowing us to communicate via texts.</h5>
    <h5 v-if="pollGroupId">Join at</h5>
    <div class="ex-code" v-if="WEBVotingEnabled">
      <img v-if="qrCode" :src="qrCode" alt="QR">
    </div>
    
    <div v-if="WEBVotingEnabled && !pollGroupId" class="join-at-container" :class="{ 'ppt-host': isPowerPointView }">
      <div class="join-at-text">{{joinAt}}</div>
      <div class="join-at-url"><strong>enterengage.digitaljoy.media</strong></div>
      <div><span class="badge">#{{eventCode}}</span></div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import utils from '../../../../common/utils';

export default {
  name: 'info-slide',
  computed: {
    ...mapState({
      formattedPhoneNumber: (state) => state.user.formattedPhoneNumber,
      eventCode: (state) => state.user.eventCode,
      smsEnabled: (state) => state.poll.smsEnabled,
      WEBVotingEnabled: (state) => state.poll.WEBVotingEnabled,
      qrCode: (state) => state.user.qrCode,
      pollGroupId: (state) => state.poll.pollGroupId
    }),
    joinAt() {
      return this.smsEnabled ? 'or join at' : 'Join at';
    },
    isPowerPointView() {
      return utils.getQueryParam('ppt') === '1';
    }
  },
  watch: {
    eventCode(value) {
      value && this.getQRCode();
    },
    pollGroupId() {
      this.eventCode && this.getQRCode();
    }
  },
  methods: {
    ...mapActions([
      'getQRCode'
    ])
  },
  mounted() {
    this.eventCode && this.getQRCode();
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
    font-size: 1.5rem;
    line-height: 1.3em;
  }
  h5 {
    font-size: 0.7rem;
    font-style: italic;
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
.ex-info.ppt-host .ex-code img {
  max-width: 132px;
}
.join-at-container {
  font-size: 19px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  .join-at-text {
    font-size: 1.5rem;
  }
  .join-at-url {
    width: 100%;
    line-height: 1.15;
  }
  &.ppt-host {
    font-size: 19px !important;
    .join-at-url {
      width: auto;
      white-space: nowrap;
      font-size: 0.74rem;
      letter-spacing: -0.025em;
      transform: scaleX(0.92);
      transform-origin: center top;
    }
  }
}
@media only screen and (max-width: 1200px) {
  .ex-info {
    h3 {
      font-size: 1.4vw;
    }
    .badge {
      font-size: 2.2vw;
    }
  }

}
</style>

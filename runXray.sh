#!/bin/bash
wget https://s3.dualstack.us-east-2.amazonaws.com/aws-xray-assets.us-east-2/xray-daemon/aws-xray-daemon-2.x.deb -P /home/ubuntu
dpkg -i /home/ubuntu/aws-xray-daemon-2.x.deb

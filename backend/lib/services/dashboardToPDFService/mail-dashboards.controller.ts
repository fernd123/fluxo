import { MailingService } from "../mailingService/mailing.service";
const serverConfig = require('../../../config/mailing.config');
const puppeteer = require('puppeteer');
import User, { IUser } from '../../module/admin/users/model/user.model'
import Dashboard, { IDashboard } from '../../module/dashboard/model/dashboard.model';
import { HttpException } from '../../module/global/model/index';
import { Request, Response } from 'express';

export class MailDashboardsController {

  static sendDashboard = async (dashboard: string, userMail: string, transporter: any, message: string, token: string) => {

    try {


      //const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
      const browser = await puppeteer.launch();
      const loginPage = await browser.newPage();

      const wait = (ms) => {
        return new Promise<void>(resolve => setTimeout(() => resolve(), ms));
      }

      await loginPage.on('response', async (response) => {

        try {
          const res = await response.json();

          const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--start-maximized'] });
          //const browser = await puppeteer.launch({ headless: false, args:['--start-maximized']});
          const page = await browser.newPage();

          await page.setViewport({
            width: 1366,
            height: 768
          });
          await page.goto(`${serverConfig.server_baseURL}`)
          await page.evaluate((res) => {

          }, res);


          let previousType = "";


          Dashboard.findById(dashboard, (err, dash: IDashboard) => {

            if (err) {
              return (new HttpException(500, 'Error searching the dashboard'));
            }

            if (!dash) {
              return (new HttpException(400, 'Dashboard not exist with this id'));
            }
            previousType = dash.config.visible;
            dash.config.visible = "shared";

            let config = dash.config;
            config.visible = "shared";
            dash.config = config;
            dash.save((err, dash) => {

              if (err) {
                return (new HttpException(500, 'Error updating dashboard'));
              }



            });


          });

          Dashboard.findByIdAndUpdate(dashboard, { "config.visible": "shared" }, (err, dashboard: IDashboard) => {

          });


          await page.goto(`${serverConfig.server_baseURL}#/public/${dashboard}`);

          await wait(2000);
          await page.click('#gearButton');  //Accedo al panel
          await wait(3000);

          await page.click('#saveASPDF');   //Descargo el PDF
          await wait(20000);


          const filename = `${dashboard}.pdf`;
          const filepath = __dirname;
          await page.pdf(
            {
              path: `${__dirname}/${dashboard}.pdf`,
              // format: 'a3',
              width: 1380,
              height: 775,
              printBackground: true,
              displayHeaderFooter: false,
              landscape: false,

            });
          await browser.close();
          const link = `${serverConfig.server_baseURL}#/dashboard/${dashboard}`
          MailingService.mailDashboardSending(userMail, filename, filepath, transporter, message, link);

          Dashboard.findByIdAndUpdate(dashboard, { "config.visible": previousType }, (err, dashboard: IDashboard) => {

          });

        } catch (err) {
          throw err;
        }
      });

      await loginPage.goto(`${serverConfig.server_apiURL}/admin/user/fake-login/${userMail}/${token}`, { waitUntil: 'networkidle2' })
      await browser.close();

    }
    catch (err) {
      throw err;
    }

  }

}

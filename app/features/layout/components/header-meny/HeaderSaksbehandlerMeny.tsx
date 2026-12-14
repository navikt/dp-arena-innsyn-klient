import {LeaveIcon} from "@navikt/aksel-icons";
import {Dropdown, InternalHeader, Switch} from "@navikt/ds-react";

import {useSaksbehandler} from "~/hooks/useSaksbehandler";
import type {ISaksbehandler} from "~/features/layout/clients/auth.server";

import styles from "./HeaderMeny.module.css";

interface IProps {
  saksbehandler: ISaksbehandler;
}

export function HeaderSaksbehandlerMeny({ saksbehandler }: IProps) {
  const { skjulSensitiveOpplysninger, setSkjulSensitiveOpplysninger } = useSaksbehandler();

  return (
    <div className={styles.user}>
      <Dropdown>
        <InternalHeader.UserButton
          name={saksbehandler.givenName}
          description={saksbehandler.onPremisesSamAccountName}
          as={Dropdown.Toggle}
        />
        <Dropdown.Menu className={styles.dropdownMeny}>
          <Dropdown.Menu.List>
            <Dropdown.Menu.List.Item>
              <Switch
                checked={skjulSensitiveOpplysninger}
                size={"small"}
                onChange={(e) => setSkjulSensitiveOpplysninger(e.target.checked)}
              >
                Skjul sensitive opplysninger (Best effort)
              </Switch>
            </Dropdown.Menu.List.Item>
            <Dropdown.Menu.Divider/>
            <Dropdown.Menu.GroupedList>
              <Dropdown.Menu.GroupedList.Heading>
                Innsyn
              </Dropdown.Menu.GroupedList.Heading>
              <Dropdown.Menu.GroupedList.Item as="a" href="/">
                Saker
              </Dropdown.Menu.GroupedList.Item>

            </Dropdown.Menu.GroupedList>
            <Dropdown.Menu.Divider/>
            <Dropdown.Menu.Divider/>
            <Dropdown.Menu.GroupedList>
              <Dropdown.Menu.GroupedList.Heading>
                Migrering
              </Dropdown.Menu.GroupedList.Heading>
              <Dropdown.Menu.GroupedList.Item as="a" href="/migrering">
                Migreringer
              </Dropdown.Menu.GroupedList.Item>
                <Dropdown.Menu.GroupedList.Item as="a" href="/migrering/batch/migreringer">
                Batch Migrering
              </Dropdown.Menu.GroupedList.Item>
              <Dropdown.Menu.GroupedList.Item as="a" href="/migrering/opplysningsprodusenter">
                Opplysningsprodusenter
              </Dropdown.Menu.GroupedList.Item>
            </Dropdown.Menu.GroupedList>
            <Dropdown.Menu.Divider/>

            <Dropdown.Menu.List.Item>
              <a href={"/oauth2/logout"} className={styles.loggUt}>
                Logg ut <LeaveIcon aria-hidden fontSize="1.5rem" />
              </a>
            </Dropdown.Menu.List.Item>
          </Dropdown.Menu.List>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
}
